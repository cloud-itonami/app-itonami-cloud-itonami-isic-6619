import { createHash } from "node:crypto";
import { SqliteIsic6619Store, sha256Hex } from "./sqlite-store.mts";

/**
 * ISIC-6619 card-settlement domain logic for the OSDK/OaC wrap.
 *
 * Mirrors the .cljk actor in `src/card/`:
 * - facts.cljk    -> JURISDICTION_CATALOG (G2 spec-basis table).
 * - governor.cljk -> hard checks: unknown jurisdiction (no spec-basis),
 *                    incomplete evidence, settlement amount exceeding
 *                    the authorized amount (recomputed from stored
 *                    ground-truth fields; missing/not-numeric figures
 *                    fail closed), unresolved fraud flag HARD-hold,
 *                    double-settlement (`settled?`) and
 *                    double-chargeback-release (`chargebackReleased?`)
 *                    guards.
 * - phase.cljk    -> phases 0..3. :settlement/finalize and
 *                    :chargeback/release are NEVER auto-eligible at
 *                    any phase (permanent invariant); :fraud/screen is
 *                    likewise never auto-eligible.
 *
 * PCI / ADR-0093 invariants:
 * - Zero raw PAN is ever persisted. Field 2 PANs arriving on the
 *   settlement rail are Luhn-checked and tokenized immediately
 *   (`tok_<sha256-prefix>`); any stored field matching a raw PAN
 *   pattern is rejected fail-closed.
 * - Actuation ops (finalize-settlement, release-chargeback-hold)
 *   require an explicit human approval receipt bound to the exact
 *   validationDigest, otherwise
 *   { ok: false, escalated: true, reason: "PHASE_APPROVAL_REQUIRED" }.
 */

export const ACTUATION_OPS = ["settlement-finalize", "chargeback-release"] as const;
export type ActuationOp = (typeof ACTUATION_OPS)[number];

export const RAW_PAN_PATTERN = /\b(?:\d[ -]?){12,18}\d\b/;

export function luhnValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

function containsRawPan(value: unknown): boolean {
  if (typeof value === "string") return RAW_PAN_PATTERN.test(value);
  if (Array.isArray(value)) return value.some(containsRawPan);
  if (value !== null && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some(containsRawPan);
  }
  return false;
}

/** Tokenize a synthetic PAN on the rail; raw digits are discarded immediately. */
export function tokenizeSyntheticPan(rawPan: string): { cardRef: string } {
  const digits = rawPan.replace(/[ -]/g, "");
  if (!/^\d{13,19}$/.test(digits)) {
    throw new Error("tokenizeSyntheticPan: synthetic PAN must be 13-19 digits");
  }
  if (!luhnValid(digits)) {
    throw new Error("tokenizeSyntheticPan: synthetic PAN failed Luhn check");
  }
  const digest = createHash("sha256").update(digits, "utf8").digest("hex");
  return { cardRef: `tok_${digest.slice(0, 24)}` };
}

// ---------------------------------------------------------------------------
// G2 regulatory catalog (mirrors src/card/facts.cljk exactly)
// ---------------------------------------------------------------------------

export interface JurisdictionRequirement {
  readonly name: string;
  readonly ownerAuthority: string;
  readonly legalBasis: string;
  readonly nationalSpec: string;
  readonly provenance: string;
  readonly requiredEvidence: readonly string[];
}

export const JURISDICTION_CATALOG: Readonly<Record<string, JurisdictionRequirement>> = {
  JPN: {
    name: "Japan",
    ownerAuthority: "経済産業省 (Ministry of Economy, Trade and Industry, METI)",
    legalBasis: "割賦販売法 (Installment Sales Act) -- クレジットカード番号等取扱契約締結事業者の登録制度",
    nationalSpec: "カード番号等取扱事業者の安全管理措置・決済代行に係る運営基準",
    provenance: "https://www.meti.go.jp/",
    requiredEvidence: [
      "取引受付記録 (transaction-intake record)",
      "オーソリゼーション開示書 (authorization-disclosure document)",
      "決済元帳証明書 (settlement-ledger certificate)",
      "チャージバック処理手続き文書 (chargeback-procedure document)",
    ],
  },
  USA: {
    name: "United States",
    ownerAuthority: "Consumer Financial Protection Bureau (CFPB)",
    legalBasis: "Fair Credit Billing Act / Regulation Z (12 CFR Part 1026, billing-error and chargeback-dispute rights)",
    nationalSpec: "Billing-error resolution and chargeback-dispute procedural requirements",
    provenance: "https://www.consumerfinance.gov/rules-policy/regulations/1026/",
    requiredEvidence: [
      "Transaction-intake record",
      "Authorization-disclosure document",
      "Settlement-ledger certificate",
      "Chargeback-procedure document",
    ],
  },
  GBR: {
    name: "United Kingdom",
    ownerAuthority: "Financial Conduct Authority (FCA)",
    legalBasis: "Payment Services Regulations 2017 (PSD2 transposition)",
    nationalSpec: "Payment-institution authorization, settlement-finality and dispute-resolution requirements",
    provenance: "https://www.fca.org.uk/",
    requiredEvidence: [
      "Transaction-intake record",
      "Authorization-disclosure document",
      "Settlement-ledger certificate",
      "Chargeback-procedure document",
    ],
  },
  DEU: {
    name: "Germany",
    ownerAuthority: "Bundesanstalt für Finanzdienstleistungsaufsicht (BaFin)",
    legalBasis: "Zahlungsdiensteaufsichtsgesetz (ZAG, Payment Services Supervision Act)",
    nationalSpec: "Zahlungsabwicklungs- und Rückbuchungsverfahren für Zahlungsinstitute",
    provenance: "https://www.bafin.de/",
    requiredEvidence: [
      "Transaktionsaufnahmeprotokoll (transaction-intake record)",
      "Autorisierungsoffenlegung (authorization-disclosure document)",
      "Abrechnungsnachweis (settlement-ledger certificate)",
      "Rückbuchungsverfahrensdokument (chargeback-procedure document)",
    ],
  },
};

export function getJurisdictionCoverage(iso3s: readonly string[]): {
  requested: number;
  covered: number;
  coveredJurisdictions: string[];
  missingJurisdictions: string[];
} {
  const covered = iso3s.filter((iso3) => Object.hasOwn(JURISDICTION_CATALOG, iso3));
  const missing = iso3s.filter((iso3) => !Object.hasOwn(JURISDICTION_CATALOG, iso3));
  return {
    requested: iso3s.length,
    covered: covered.length,
    coveredJurisdictions: [...covered].sort(),
    missingJurisdictions: [...missing].sort(),
  };
}

// ---------------------------------------------------------------------------
// Phase gate (mirrors phase.cljk)
// ---------------------------------------------------------------------------

export const PHASE_WRITES: Readonly<Record<number, readonly string[]>> = {
  0: [],
  1: ["transaction-intake"],
  2: ["transaction-intake", "jurisdiction-assess", "fraud-screen"],
  3: ["transaction-intake", "jurisdiction-assess", "fraud-screen", "settlement-finalize", "chargeback-release"],
};

export const PHASE_AUTO_AT_3: ReadonlySet<string> = new Set(["transaction-intake"]);

export const DEFAULT_PHASE = 3;

// ---------------------------------------------------------------------------
// Domain records
// ---------------------------------------------------------------------------

export interface CardTransactionRecord {
  readonly transactionId: string;
  readonly jurisdiction: string;
  readonly cardRef?: string;
  readonly authorizedAmountMinor: number;
  readonly settlementAmountMinor: number;
  readonly settled: boolean;
  readonly chargebackReleased: boolean;
  readonly chargebackHeld: boolean;
}

export interface JurisdictionAssessmentRecord {
  readonly transactionId: string;
  readonly jurisdiction: string;
  readonly evidenceChecklist: readonly string[];
}

export interface FraudScreeningRecord {
  readonly transactionId: string;
  readonly verdict: "clear" | "unresolved";
}

export interface SettlementBatchRecord {
  readonly transactionId: string;
  readonly settlementNumber: string;
  readonly amountMinor: number;
}

export interface ChargebackHoldRecord {
  readonly transactionId: string;
  readonly held: boolean;
  readonly released: boolean;
}

function settlementExceedsAuthorized(tx: CardTransactionRecord): boolean {
  return tx.settlementAmountMinor > tx.authorizedAmountMinor;
}

function settlementCheckable(tx: CardTransactionRecord): boolean {
  return Number.isFinite(tx.settlementAmountMinor) && Number.isFinite(tx.authorizedAmountMinor);
}

export class Isic6619Domain {
  readonly store: SqliteIsic6619Store;
  readonly phase: number;

  constructor(store: SqliteIsic6619Store, phase: number = DEFAULT_PHASE) {
    this.store = store;
    this.phase = phase;
  }

  private writesForPhase(): readonly string[] {
    return PHASE_WRITES[this.phase] ?? PHASE_WRITES[DEFAULT_PHASE] ?? [];
  }

  private requireWriteEnabled(op: string): { ok: boolean; reason?: string } | undefined {
    if (!this.writesForPhase().includes(op)) return { ok: false, reason: "PHASE_DISABLED" };
    return undefined;
  }

  private phaseEscalation(): { ok: boolean; escalated: boolean; reason: string } {
    return { ok: false, escalated: true, reason: "PHASE_APPROVAL_REQUIRED" };
  }

  private requireActuationApproval(
    humanApprovalRef: string | undefined,
    validationDigest: string | undefined,
    expectedDigest: string,
  ): { escalated: boolean; reason: string } | undefined {
    const bound =
      typeof humanApprovalRef === "string" &&
      humanApprovalRef.trim().length > 0 &&
      validationDigest === expectedDigest;
    if (!bound) return { escalated: true, reason: "PHASE_APPROVAL_REQUIRED" };
    return undefined;
  }

  private audit(action: string, subject: string, payload: unknown): void {
    this.store.appendAudit({ action, subject, payloadDigest: sha256Hex(JSON.stringify(payload)) });
  }

  // --- intake (only auto-eligible write, phase >= 1) ----------------------

  intakeTransaction(input: {
    transactionId: string;
    jurisdiction: string;
    authorizedAmountMinor: number;
    settlementAmountMinor: number;
    syntheticPan?: string;
    chargebackHeld?: boolean;
  }): { ok: boolean; reason?: string; record?: CardTransactionRecord } {
    const disabled = this.requireWriteEnabled("transaction-intake");
    if (disabled) return { ok: false, reason: disabled.reason };
    if (!Object.hasOwn(JURISDICTION_CATALOG, input.jurisdiction)) {
      return { ok: false, reason: "UNKNOWN_JURISDICTION" };
    }
    let cardRef: string | undefined;
    if (input.syntheticPan !== undefined) {
      try {
        cardRef = tokenizeSyntheticPan(input.syntheticPan).cardRef;
      } catch (err) {
        return { ok: false, reason: err instanceof Error ? err.message : String(err) };
      }
    }
    const rest = { ...input };
    delete (rest as Record<string, unknown>).syntheticPan;
    if (containsRawPan(rest)) return { ok: false, reason: "RAW_PAN_REJECTED" };
    const existing = this.store.getRecord<CardTransactionRecord>("CardTransaction", input.transactionId);
    if (existing) return { ok: false, reason: "ALREADY_INTAKED" };
    const record: CardTransactionRecord = {
      transactionId: input.transactionId,
      jurisdiction: input.jurisdiction,
      cardRef,
      authorizedAmountMinor: input.authorizedAmountMinor,
      settlementAmountMinor: input.settlementAmountMinor,
      settled: false,
      chargebackReleased: false,
      chargebackHeld: input.chargebackHeld ?? false,
    };
    this.store.putRecord("CardTransaction", record.transactionId, record);
    if (record.chargebackHeld) {
      this.store.putRecord("ChargebackHold", record.transactionId, {
        transactionId: record.transactionId,
        held: true,
        released: false,
      } satisfies ChargebackHoldRecord);
    }
    this.audit("intake-transaction", record.transactionId, record);
    return { ok: true, record };
  }

  // --- assessment / screening (phase >= 2 writes) --------------------------

  assessJurisdiction(input: {
    transactionId: string;
    iso3: string;
    evidenceSubmitted: readonly string[];
    specBasisCited: boolean;
  }): { ok: boolean; reason?: string } {
    const disabled = this.requireWriteEnabled("jurisdiction-assess");
    if (disabled) return { ok: false, reason: disabled.reason };
    if (containsRawPan(input)) return { ok: false, reason: "RAW_PAN_REJECTED" };
    if (!Object.hasOwn(JURISDICTION_CATALOG, input.iso3)) {
      return { ok: false, reason: "UNKNOWN_JURISDICTION" };
    }
    if (!input.specBasisCited) return { ok: false, reason: "NO_SPEC_BASIS" };
    const requirement = JURISDICTION_CATALOG[input.iso3];
    if (!requirement) return { ok: false, reason: "UNKNOWN_JURISDICTION" };
    const submitted = new Set(input.evidenceSubmitted);
    const satisfied = requirement.requiredEvidence.every((item) => submitted.has(item));
    if (!satisfied) return { ok: false, reason: "EVIDENCE_INCOMPLETE" };
    const record: JurisdictionAssessmentRecord = {
      transactionId: input.transactionId,
      jurisdiction: input.iso3,
      evidenceChecklist: [...input.evidenceSubmitted],
    };
    this.store.putRecord("JurisdictionAssessment", input.transactionId, record);
    this.audit("assess-jurisdiction", input.transactionId, record);
    return { ok: true };
  }

  screenFraud(input: {
    transactionId: string;
    verdict: "clear" | "unresolved";
  }): { ok: boolean; reason?: string } {
    const disabled = this.requireWriteEnabled("fraud-screen");
    if (disabled) return { ok: false, reason: disabled.reason };
    if (containsRawPan(input)) return { ok: false, reason: "RAW_PAN_REJECTED" };
    const record: FraudScreeningRecord = { transactionId: input.transactionId, verdict: input.verdict };
    this.store.putRecord("FraudScreening", input.transactionId, record);
    this.audit("screen-fraud", input.transactionId, record);
    return { ok: true };
  }

  private evidenceSatisfiedOnFile(transactionId: string): boolean {
    const tx = this.store.getRecord<CardTransactionRecord>("CardTransaction", transactionId);
    const assessment = this.store.getRecord<JurisdictionAssessmentRecord>("JurisdictionAssessment", transactionId);
    if (!tx || !assessment) return false;
    const requirement = JURISDICTION_CATALOG[tx.jurisdiction];
    if (!requirement) return false;
    const submitted = new Set(assessment.evidenceChecklist);
    return requirement.requiredEvidence.every((item) => submitted.has(item));
  }

  private fraudUnresolvedOnFile(transactionId: string): boolean {
    const screening = this.store.getRecord<FraudScreeningRecord>("FraudScreening", transactionId);
    return screening?.verdict === "unresolved";
  }

  // --- actuation ops -------------------------------------------------------

  finalizeSettlement(input: {
    transactionId: string;
    humanApprovalRef?: string;
    validationDigest?: string;
  }): { ok: boolean; escalated?: boolean; reason?: string; settlementNumber?: string } {
    const disabled = this.requireWriteEnabled("settlement-finalize");
    if (disabled) return { ok: false, reason: disabled.reason };
    if (containsRawPan(input)) return { ok: false, reason: "RAW_PAN_REJECTED" };
    const tx = this.store.getRecord<CardTransactionRecord>("CardTransaction", input.transactionId);
    if (!tx) return { ok: false, reason: "TRANSACTION_NOT_FOUND" };
    if (tx.settled) return { ok: false, reason: "ALREADY_SETTLED" };
    if (!settlementCheckable(tx)) return { ok: false, reason: "SETTLEMENT_AMOUNT_NOT_CHECKABLE" };
    if (settlementExceedsAuthorized(tx)) return { ok: false, reason: "SETTLEMENT_EXCEEDS_AUTHORIZED" };
    if (this.fraudUnresolvedOnFile(input.transactionId)) return { ok: false, reason: "FRAUD_FLAG_UNRESOLVED" };
    if (!this.evidenceSatisfiedOnFile(input.transactionId)) return { ok: false, reason: "EVIDENCE_INCOMPLETE" };
    const expected = actuationValidationDigest("settlement-finalize", input.transactionId);
    const gate = this.requireActuationApproval(input.humanApprovalRef, input.validationDigest, expected);
    if (gate) return { ok: false, escalated: true, reason: gate.reason };
    const settlementNumber = `${tx.jurisdiction.toUpperCase()}-STL-${input.transactionId}`;
    const batch: SettlementBatchRecord = {
      transactionId: input.transactionId,
      settlementNumber,
      amountMinor: tx.settlementAmountMinor,
    };
    this.store.putRecord("SettlementBatch", input.transactionId, batch);
    this.store.putRecord("CardTransaction", tx.transactionId, { ...tx, settled: true });
    this.audit("finalize-settlement", input.transactionId, { ...batch, humanApprovalRef: input.humanApprovalRef });
    return { ok: true, settlementNumber };
  }

  releaseChargebackHold(input: {
    transactionId: string;
    humanApprovalRef?: string;
    validationDigest?: string;
  }): { ok: boolean; escalated?: boolean; reason?: string } {
    const disabled = this.requireWriteEnabled("chargeback-release");
    if (disabled) return { ok: false, reason: disabled.reason };
    if (containsRawPan(input)) return { ok: false, reason: "RAW_PAN_REJECTED" };
    const tx = this.store.getRecord<CardTransactionRecord>("CardTransaction", input.transactionId);
    if (!tx) return { ok: false, reason: "TRANSACTION_NOT_FOUND" };
    if (tx.chargebackReleased) return { ok: false, reason: "ALREADY_RELEASED" };
    if (this.fraudUnresolvedOnFile(input.transactionId)) return { ok: false, reason: "FRAUD_FLAG_UNRESOLVED" };
    if (!this.evidenceSatisfiedOnFile(input.transactionId)) return { ok: false, reason: "EVIDENCE_INCOMPLETE" };
    const expected = actuationValidationDigest("chargeback-release", input.transactionId);
    const gate = this.requireActuationApproval(input.humanApprovalRef, input.validationDigest, expected);
    if (gate) return { ok: false, escalated: true, reason: gate.reason };
    this.store.putRecord("CardTransaction", tx.transactionId, { ...tx, chargebackReleased: true, chargebackHeld: false });
    this.store.putRecord("ChargebackHold", input.transactionId, {
      transactionId: input.transactionId,
      held: false,
      released: true,
    } satisfies ChargebackHoldRecord);
    this.audit("release-chargeback-hold", input.transactionId, { transactionId: input.transactionId });
    return { ok: true };
  }

  // --- read-only functions ---------------------------------------------------

  getSettlementSummary(): { settledCount: number; totalSettledMinor: number; heldCount: number } {
    const batches = this.store.listRecords<SettlementBatchRecord>("SettlementBatch");
    const holds = this.store.listRecords<ChargebackHoldRecord>("ChargebackHold");
    return {
      settledCount: batches.length,
      totalSettledMinor: batches.reduce((sum, b) => sum + b.amountMinor, 0),
      heldCount: holds.filter((h) => h.held && !h.released).length,
    };
  }

  listHeldChargebacks(): ChargebackHoldRecord[] {
    return this.store
      .listRecords<ChargebackHoldRecord>("ChargebackHold")
      .filter((h) => h.held && !h.released);
  }

  getJurisdictionCoverage(iso3s: readonly string[]) {
    return getJurisdictionCoverage(iso3s);
  }

  verifyAuditChain() {
    return this.store.verifyAuditChain();
  }
}

export function actuationValidationDigest(op: ActuationOp, subject: string, extra?: string): string {
  return sha256Hex(JSON.stringify({ op, subject, extra: extra ?? "" }));
}

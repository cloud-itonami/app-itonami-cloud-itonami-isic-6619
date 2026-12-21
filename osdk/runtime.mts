import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient, type Client } from "@osdk/client";
import {
  ACTION_BINDINGS,
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  OBJECT_TYPE_PRIMARY_KEYS,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  type ActionApiName,
  type ExecutionMode,
} from "./constants.mts";
import { $Actions, $Interfaces, $Objects, $ontologyRid } from "./sdk/dist/index.js";
import {
  Isic6619Domain,
  JURISDICTION_CATALOG,
  RAW_PAN_PATTERN,
  actuationValidationDigest,
  getJurisdictionCoverage,
  luhnValid,
  tokenizeSyntheticPan,
} from "./domain.mts";
import { SqliteIsic6619Store } from "./sqlite-store.mts";

export {
  Isic6619Domain,
  JURISDICTION_CATALOG,
  RAW_PAN_PATTERN,
  actuationValidationDigest,
  getJurisdictionCoverage,
  luhnValid,
  tokenizeSyntheticPan,
} from "./domain.mts";
export { SqliteIsic6619Store } from "./sqlite-store.mts";
export {
  LiveCardSchemeRailAdapter,
  SandboxCardRailAdapter,
  LIVE_RAIL_GATE,
  SUPPORTED_MTIS,
  decodeIso8583,
  encodeIso8583,
  evaluateAuthorizationPolicy,
} from "./iso8583-adapter.mts";
export { SoftwareTestHsmAdapter, HardwareHsmGateAdapter, HARDWARE_HSM_DESCRIPTORS, hardwareHsmDescriptorFor, evaluatePciDssPosture, PCI_HSM_GATE, SOFTWARE_TEST_HSM_MODE, HsmGateError, HsmPortError } from "./pci-hsm-ontology.mts";
export type { HsmPort, PciArchitectureFacts, PciPostureAssessment, PciRequirementAssessment, HardwareHsmDescriptor, HardwareHsmVendorKey } from "./pci-hsm-ontology.mts";
export { StanLedger, FrameDecoder, frameIsoMessage, assertLoopbackHost, handleSwitchMessage, generateLoopbackTestTlsMaterial, cleanupLoopbackTestTlsMaterial, startLoopbackTlsSwitchServer, connectLoopbackTlsClient, sendFramedOverSocket, LiveIso8583SchemeLink, SwitchGateError, SwitchFrameError, SWITCH_GATE, MAX_FRAME_BYTES, assertNoRawPanInText, tokenizeField2 } from "./iso8583-tcp-switch.mts";
export type { SwitchReceipt, StanLedgerEntry, LoopbackTestTlsMaterial, LoopbackSwitchServer } from "./iso8583-tcp-switch.mts";

const osdkDir = import.meta.dirname;
const SECRET_PATTERNS = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\blin_api_[A-Za-z0-9_]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----/,
];

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey", "private_key", "passphrase", "secret", "apikey", "api_key", "password", "token", "accesstoken", "access_token", "authorization", "cookie",
]);

export { $Actions, $Interfaces, $Objects, $ontologyRid };

export interface ActionReceipt {
  readonly actionApiName: ActionApiName;
  readonly objectType: string;
  readonly primaryKeyValue: string;
  readonly executionMode: ExecutionMode;
  readonly validationDigest: string;
  readonly egressPermitted: boolean;
  readonly recordedAt: string;
}

export interface OsdkActionResult {
  readonly ok: boolean;
  readonly reason?: string;
  readonly escalated?: boolean;
  readonly receipt?: ActionReceipt;
  readonly record?: Record<string, unknown>;
}

export interface DomainOsdkRuntimeOptions {
  readonly dbPath?: string;
}

export function computeValidationDigest(payload: Record<string, unknown>): string {
  const sorted: Record<string, unknown> = {};
  for (const k of Object.keys(payload).sort()) {
    if (k !== "validationDigest" && k !== "executionMode") sorted[k] = payload[k];
  }
  return createHash("sha256").update(JSON.stringify(sorted)).digest("hex");
}

export function assertGreenCrossSafe(params: Record<string, unknown>): void {
  if (params.egressPermitted === true) {
    throw new Error(`Green-Cross violation (${GREEN_CROSS_ADR}): egressPermitted=true rejected fail-closed`);
  }
  for (const [k, v] of Object.entries(params)) {
    if (FORBIDDEN_CREDENTIAL_KEYS.has(k.toLowerCase())) {
      throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): forbidden key "${k}"`);
    }
    if (typeof v === "string") {
      for (const re of SECRET_PATTERNS) {
        if (re.test(v)) {
          throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): secret pattern in "${k}"`);
        }
      }
    }
  }
}

function containsRawPan(value: unknown): boolean {
  if (typeof value === "string") return RAW_PAN_PATTERN.test(value);
  if (Array.isArray(value)) return value.some(containsRawPan);
  if (value !== null && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some(containsRawPan);
  }
  return false;
}

function asRawPanParams(params: Record<string, unknown>): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...params };
  const panCandidates = ["cardRef", "maskedReference"];
  for (const key of panCandidates) {
    if (typeof copy[key] === "string" && /^tok_/.test(copy[key] as string)) {
      delete copy[key];
    }
  }
  return copy;
}

type DomainGuardResult = { ok: boolean; escalated?: boolean; reason?: string };

function invokeDomainGuard(
  domain: Isic6619Domain,
  actionApiName: ActionApiName,
  params: Record<string, unknown>,
  humanApprovalRef: string | undefined,
  validationDigest: string | undefined,
): DomainGuardResult {
  switch (actionApiName) {
    case "intake-transaction": {
      const r = domain.intakeTransaction({
        transactionId: String(params.transactionId ?? ""),
        jurisdiction: String(params.jurisdictionIso3 ?? params.jurisdiction ?? ""),
        authorizedAmountMinor: typeof params.authorizedAmountMinor === "number" ? params.authorizedAmountMinor : 0,
        settlementAmountMinor: typeof params.settlementAmountMinor === "number" ? params.settlementAmountMinor : 0,
        syntheticPan: typeof params.syntheticPan === "string" ? params.syntheticPan : undefined,
        chargebackHeld: params.chargebackHeld === true,
      });
      return r;
    }
    case "assess-jurisdiction": {
      const evidence = typeof params.evidenceChecklist === "string"
        ? params.evidenceChecklist.split("|").filter((s) => s.length > 0)
        : Array.isArray(params.evidenceSubmitted) ? (params.evidenceSubmitted as string[]) : [];
      const r = domain.assessJurisdiction({
        transactionId: String(params.transactionId ?? ""),
        iso3: String(params.jurisdictionIso3 ?? params.jurisdiction ?? ""),
        evidenceSubmitted: evidence,
        specBasisCited: typeof params.specBasisRef === "string" && params.specBasisRef.length > 0,
      });
      return r;
    }
    case "screen-fraud": {
      const r = domain.screenFraud({ transactionId: String(params.transactionId ?? ""), verdict: params.verdict === "unresolved" ? "unresolved" : "clear" });
      return r;
    }
    case "finalize-settlement": {
      const r = domain.finalizeSettlement({ transactionId: String(params.transactionId ?? ""), humanApprovalRef, validationDigest });
      return r;
    }
    case "release-chargeback-hold": {
      const r = domain.releaseChargebackHold({ transactionId: String(params.transactionId ?? ""), humanApprovalRef, validationDigest });
      return r;
    }
    default:
      return { ok: false, reason: `Unknown action: ${String(actionApiName)}` };
  }
}

const ACTUATION_ACTIONS: ReadonlySet<string> = new Set(["finalize-settlement", "release-chargeback-hold"]);

export function createDomainOsdkRuntime(options: DomainOsdkRuntimeOptions = {}) {
  const durableStore = options.dbPath ? new SqliteIsic6619Store(options.dbPath) : undefined;
  const domainStore = durableStore ?? new SqliteIsic6619Store(":memory:");
  const ownedDomainStore = !durableStore;
  void ownedDomainStore;
  const domain = new Isic6619Domain(domainStore);
  const stores = new Map<string, Map<string, Record<string, unknown>>>();
  for (const objectType of Object.keys(OBJECT_TYPE_PRIMARY_KEYS)) {
    stores.set(objectType, new Map());
  }
  const receipts: ActionReceipt[] = [];
  let closed = false;

  const localClient: Client = createClient("http://127.0.0.1:0", $ontologyRid, async () => "local-inprocess");

  function executeAction(
    actionApiName: ActionApiName,
    mode: ExecutionMode,
    params: Record<string, unknown>,
  ): OsdkActionResult {
    const binding = ACTION_BINDINGS[actionApiName];
    if (!binding) return { ok: false, reason: `Unknown action: ${String(actionApiName)}` };
    if (closed) return { ok: false, reason: "Runtime is closed" };
    try {
      assertGreenCrossSafe(params);
    } catch (err) {
      return { ok: false, reason: err instanceof Error ? err.message : String(err) };
    }
    const pkVal = params[binding.primaryKey];
    if (typeof pkVal !== "string" || !pkVal.trim()) {
      return { ok: false, reason: `Missing required primary key "${binding.primaryKey}"` };
    }
    if (containsRawPan(asRawPanParams(params)) && actionApiName !== "intake-transaction") {
      return { ok: false, reason: "RAW_PAN_REJECTED" };
    }
    const jurisdictionInput = typeof params.jurisdictionIso3 === "string" ? params.jurisdictionIso3 : typeof params.jurisdiction === "string" ? params.jurisdiction : undefined;
    if (jurisdictionInput !== undefined && !Object.hasOwn(JURISDICTION_CATALOG, jurisdictionInput)) {
      return { ok: false, reason: "UNKNOWN_JURISDICTION" };
    }
    const expectedDigest = computeValidationDigest(params);
    const suppliedDigest = typeof params.validationDigest === "string" && params.validationDigest.length > 0 ? params.validationDigest : undefined;
    if (mode === "VALIDATE_AND_EXECUTE" && suppliedDigest !== undefined && suppliedDigest !== expectedDigest) {
      return { ok: false, reason: "Validation digest mismatch between VALIDATE_ONLY and execute payload" };
    }
    const isActuation = ACTUATION_ACTIONS.has(actionApiName);
    const humanApprovalRef = typeof params.humanApprovalRef === "string" && params.humanApprovalRef.trim().length > 0 ? params.humanApprovalRef : undefined;
    const actuationDigest = isActuation
      ? computeActuationDigestForAction(actionApiName, params)
      : suppliedDigest;
    const guardDigest = isActuation ? actuationDigest : suppliedDigest;
    const store = stores.get(binding.objectType);
    if (!store) return { ok: false, reason: `Unregistered objectType store: ${binding.objectType}` };
    const duplicate = durableStore
      ? durableStore.getRecord<Record<string, unknown>>(binding.objectType, pkVal) !== undefined
      : store.has(pkVal);
    if (mode === "VALIDATE_AND_EXECUTE" && duplicate) {
      return { ok: false, reason: `Duplicate ${binding.objectType} primary key: ${pkVal}` };
    }
    const receipt: ActionReceipt = {
      actionApiName,
      objectType: binding.objectType,
      primaryKeyValue: pkVal,
      executionMode: mode,
      validationDigest: expectedDigest,
      egressPermitted: false,
      recordedAt: new Date().toISOString(),
    };
    if (mode === "VALIDATE_ONLY") {
      if (isActuation && (humanApprovalRef === undefined || guardDigest === undefined || guardDigest !== actuationDigest)) {
        return { ok: false, escalated: true, reason: "PHASE_APPROVAL_REQUIRED", receipt };
      }
      return { ok: true, receipt };
    }
    if (isActuation && (humanApprovalRef === undefined || guardDigest === undefined || guardDigest !== actuationDigest)) {
      return { ok: false, escalated: true, reason: "PHASE_APPROVAL_REQUIRED", receipt };
    }
    const guard = invokeDomainGuard(domain, actionApiName, params, humanApprovalRef, guardDigest);
    if (!guard.ok) {
      const escalated = guard.escalated === true || guard.reason === "PHASE_APPROVAL_REQUIRED";
      return escalated
        ? { ok: false, escalated: true, reason: guard.reason ?? "PHASE_APPROVAL_REQUIRED", receipt }
        : { ok: false, reason: guard.reason ?? "Domain guard rejected the action", receipt };
    }
    const { syntheticPan: _discardedPan, ...persistedParams } = params;
    void _discardedPan;
    const domainRecord = domainStore.getRecord<Record<string, unknown>>(binding.objectType, pkVal);
    const record: Record<string, unknown> = {
      ...(domainRecord ?? {}),
      ...persistedParams,
      __apiName: binding.objectType,
      __primaryKey: pkVal,
      egressPermitted: false,
      executionMode: mode,
      validationDigest: expectedDigest,
      governanceStatus: "recorded",
      updatedAt: receipt.recordedAt,
    };
    if (durableStore) {
      durableStore.putRecord(binding.objectType, pkVal, record);
      durableStore.appendAudit({ action: actionApiName, subject: pkVal, payloadDigest: expectedDigest });
    }
    store.set(pkVal, record);
    receipts.push(receipt);
    return { ok: true, receipt, record };
  }

  function computeActuationDigestForAction(actionApiName: ActionApiName, params: Record<string, unknown>): string {
    switch (actionApiName) {
      case "finalize-settlement":
        return actuationValidationDigest("settlement-finalize", String(params.transactionId ?? ""));
      case "release-chargeback-hold":
        return actuationValidationDigest("chargeback-release", String(params.transactionId ?? ""));
      default:
        return "";
    }
  }

  function listObjects(objectType: string): Array<Record<string, unknown>> {
    if (durableStore) {
      return durableStore.listRecords<Record<string, unknown>>(objectType);
    }
    return Array.from(stores.get(objectType)?.values() ?? []);
  }

  function close(): void {
    if (closed) return;
    closed = true;
    domainStore.close();
  }

  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    sdkOntologyRid: $ontologyRid,
    namespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    reservedYataversePort: RESERVED_YATAVERSE_PORT,
    client: localClient,
    durableStore: durableStore ?? domainStore,
    domain,
    executeAction,
    listObjects,
    close,
    getReceipts: () => [...receipts],
    getSettlementSummary: () => domain.getSettlementSummary(),
    listHeldChargebacks: () => domain.listHeldChargebacks(),
    getJurisdictionCoverage: (iso3s: readonly string[]) => domain.getJurisdictionCoverage(iso3s),
    verifyAuditChain: () => domain.verifyAuditChain(),
  };
}

export function getSchemaSummary() {
  const ontPath = join(osdkDir, "ontology.json");
  const raw = JSON.parse(readFileSync(ontPath, "utf8")) as {
    ontology?: {
      objectTypes?: Record<string, unknown>;
      actionTypes?: Record<string, unknown>;
      linkTypes?: Record<string, unknown>;
      interfaceTypes?: Record<string, unknown>;
    };
    importedOntology?: {
      objectTypes?: Record<string, unknown>;
      interfaceTypes?: Record<string, unknown>;
    };
  };
  const ont = raw.ontology ?? {};
  const imp = raw.importedOntology ?? {};
  const linkEntries = Object.values(ont.linkTypes ?? {}) as Array<{
    linkType?: {
      definition?: {
        oneToMany?: {
          objectTypeRidOneSide?: string;
          objectTypeRidManySide?: string;
        };
      };
    };
  }>;
  const crossLinks = linkEntries
    .filter((entry) => {
      const oneObj = entry?.linkType?.definition?.oneToMany?.objectTypeRidOneSide ?? "";
      const manyObj = entry?.linkType?.definition?.oneToMany?.objectTypeRidManySide ?? "";
      return /^(gov|oac)./.test(oneObj) || /^(gov|oac)./.test(manyObj);
    })
    .map((entry) => entry?.linkType?.definition?.oneToMany?.objectTypeRidOneSide ?? "");
  const kotobaOacPath = join(osdkDir, "ontology.oac.kotoba");
  const docsManifestPath = join(osdkDir, "docs-manifest.oac.kotoba");
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    objectTypes: Object.keys(ont.objectTypes ?? {}),
    actionTypes: Object.keys(ont.actionTypes ?? {}),
    linkTypes: Object.keys(ont.linkTypes ?? {}),
    interfaceTypes: Object.keys(ont.interfaceTypes ?? {}),
    importedInterfaceTypes: Object.keys(imp.interfaceTypes ?? {}),
    importedObjectTypes: Object.keys(imp.objectTypes ?? {}),
    crossOntologyLinks: crossLinks,
    kotobaOacPresent: existsSync(kotobaOacPath),
    docsManifestPresent: existsSync(docsManifestPath),
    adrs: { greenCross: GREEN_CROSS_ADR, credentialCards: CREDENTIAL_CARDS_ADR },
    reservedYataversePort: RESERVED_YATAVERSE_PORT,
  };
}

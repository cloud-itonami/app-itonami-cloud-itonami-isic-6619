import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { ACTION_BINDINGS, CROSS_ONTOLOGY_MODE, ONTOLOGY_RID, type ActionApiName } from "./constants.mts";
import { computeValidationDigest, createDomainOsdkRuntime, getSchemaSummary } from "./runtime.mts";
import {
  Isic6619Domain,
  JURISDICTION_CATALOG,
  actuationValidationDigest,
  getJurisdictionCoverage,
} from "./domain.mts";
import { SqliteIsic6619Store } from "./sqlite-store.mts";
import {
  LiveCardSchemeRailAdapter,
  SandboxCardRailAdapter,
  decodeIso8583,
  encodeIso8583,
} from "./iso8583-adapter.mts";

const osdkDir = import.meta.dirname;
const SYNTHETIC_PAN = "4532015112830366";

function withTempStore<T>(fn: (store: SqliteIsic6619Store) => T): T {
  const dir = mkdtempSync(join(process.env.TMPDIR ?? "/tmp", "isic6619-test-"));
  const store = new SqliteIsic6619Store(join(dir, "isic6619.db"));
  try {
    return fn(store);
  } finally {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

function readyTransaction(domain: Isic6619Domain, transactionId: string, overrides: { authorized?: number; settlement?: number; held?: boolean } = {}): void {
  const intake = domain.intakeTransaction({
    transactionId,
    jurisdiction: "USA",
    authorizedAmountMinor: overrides.authorized ?? 5000,
    settlementAmountMinor: overrides.settlement ?? 5000,
    syntheticPan: SYNTHETIC_PAN,
    chargebackHeld: overrides.held ?? false,
  });
  assert.equal(intake.ok, true, JSON.stringify(intake));
  const requirement = JURISDICTION_CATALOG.USA;
  assert.ok(requirement);
  const assessed = domain.assessJurisdiction({
    transactionId,
    iso3: "USA",
    evidenceSubmitted: [...requirement.requiredEvidence],
    specBasisCited: true,
  });
  assert.equal(assessed.ok, true, JSON.stringify(assessed));
  assert.equal(domain.screenFraud({ transactionId, verdict: "clear" }).ok, true);
}

describe("cloud-itonami/app-itonami-cloud-itonami-isic-6619 Palantir OSDK & Kotoba OaC", () => {
  it("matches compiled ontology IR, generated SDK manifest, and Kotoba OaC companion", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string; ontologySha256: string; sdkTreeSha256: string; fileCount: number;
    };
    const summary = getSchemaSummary();
    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.ok(manifest.fileCount >= 6);
    assert.ok(summary.objectTypes.includes("CardTransaction"));
    assert.ok(summary.objectTypes.includes("SettlementBatch"));
    assert.ok(summary.actionTypes.length >= 5);
    assert.ok(summary.linkTypes.length >= 4);
    const oacTxt = readFileSync(join(osdkDir, "ontology.oac.kotoba"), "utf8");
    assert.match(oacTxt, /\(:schema-version "kotoba\/oac\/v1"\)/);
    assert.match(oacTxt, /\(:verification-state :hypothesis\)/);
    if (CROSS_ONTOLOGY_MODE) {
      assert.equal(summary.interfaceTypes.length, 0);
      assert.ok(summary.importedInterfaceTypes.includes("gov.DomainGovernedArtifact"));
      assert.ok(summary.importedObjectTypes.includes("gov.RepositoryAnchor"));
      assert.ok(summary.importedObjectTypes.includes("oac.SekaiShushuDomain"));
      assert.ok(summary.crossOntologyLinks.length >= 2);
      assert.equal(summary.docsManifestPresent, true);
    }
  });

  it("enforces VALIDATE_ONLY -> VALIDATE_AND_EXECUTE and Green-Cross fail-closed", () => {
    const runtime = createDomainOsdkRuntime();
    const firstAction = "intake-transaction" as ActionApiName;
    const binding = ACTION_BINDINGS[firstAction];
    assert.equal(runtime.executeAction(firstAction, "VALIDATE_ONLY", { egressPermitted: false }).ok, false);
    assert.equal(runtime.executeAction(firstAction, "VALIDATE_ONLY", { [binding.primaryKey]: "id-1", egressPermitted: true }).ok, false);
    const payload: Record<string, unknown> = {
      [binding.primaryKey]: "id-valid-001", jurisdictionIso3: "USA", authorizedAmountMinor: 100, settlementAmountMinor: 100, egressPermitted: false, executionMode: "VALIDATE_ONLY", governanceStatus: "admitted", createdAt: "2026-12-15T00:00:00.000Z",
    };
    payload.validationDigest = computeValidationDigest(payload);
    assert.equal(runtime.executeAction(firstAction, "VALIDATE_ONLY", payload).ok, true);
    assert.equal(runtime.listObjects(binding.objectType).length, 0);
    assert.equal(runtime.executeAction(firstAction, "VALIDATE_AND_EXECUTE", { ...payload, executionMode: "VALIDATE_AND_EXECUTE" }).ok, true);
    assert.equal(runtime.executeAction(firstAction, "VALIDATE_AND_EXECUTE", payload).ok, false);
  });

  it("classifies the ontology honestly as hypothesis", () => {
    const classification = JSON.parse(readFileSync(join(osdkDir, "ontology-classification.json"), "utf8"));
    assert.equal(classification.status, "hypothesis");
    assert.equal(classification.deterministic, false);
    assert.equal(classification.codebookSha256, null);
    assert.equal(classification.reason, "domain-actor-osdk-replacing-taxonomy-stub");
    const pkg = JSON.parse(readFileSync(join(osdkDir, "package.json"), "utf8"));
    assert.equal(pkg.verificationState, "hypothesis");
  });

  it("mirrors the G2 jurisdiction catalog and fails closed on unknown ISO3", () => {
    assert.deepEqual(Object.keys(JURISDICTION_CATALOG).sort(), ["DEU", "GBR", "JPN", "USA"]);
    const coverage = getJurisdictionCoverage(["JPN", "FRA"]);
    assert.equal(coverage.covered, 1);
    assert.deepEqual(coverage.missingJurisdictions, ["FRA"]);
    withTempStore((store) => {
      const domain = new Isic6619Domain(store);
      const bad = domain.intakeTransaction({ transactionId: "tx-x", jurisdiction: "FRA", authorizedAmountMinor: 100, settlementAmountMinor: 100 });
      assert.equal(bad.ok, false);
      assert.equal(bad.reason, "UNKNOWN_JURISDICTION");
      const noEvidence = domain.intakeTransaction({ transactionId: "tx-y", jurisdiction: "USA", authorizedAmountMinor: 100, settlementAmountMinor: 100 });
      assert.equal(noEvidence.ok, true);
      const incomplete = domain.assessJurisdiction({ transactionId: "tx-y", iso3: "USA", evidenceSubmitted: ["Transaction-intake record"], specBasisCited: true });
      assert.equal(incomplete.reason, "EVIDENCE_INCOMPLETE");
    });
  });

  it("never persists a raw PAN and rejects raw PAN patterns", () => {
    withTempStore((store) => {
      const domain = new Isic6619Domain(store);
      readyTransaction(domain, "tx-pan");
      const rows = JSON.stringify(store.listRecords("CardTransaction")) + JSON.stringify(store.listAudit());
      assert.ok(!rows.includes(SYNTHETIC_PAN));
      const badLuhn = domain.intakeTransaction({ transactionId: "tx-bad", jurisdiction: "USA", authorizedAmountMinor: 1, settlementAmountMinor: 1, syntheticPan: "4532015112830367" });
      assert.equal(badLuhn.ok, false);
      assert.match(String(badLuhn.reason), /Luhn/);
    });
  });

  it("escalates actuation without approval and rejects double settlement/release", () => {
    withTempStore((store) => {
      const domain = new Isic6619Domain(store);
      readyTransaction(domain, "tx-1", { held: true });
      const noApproval = domain.finalizeSettlement({ transactionId: "tx-1" });
      assert.equal(noApproval.ok, false);
      assert.equal(noApproval.escalated, true);
      assert.equal(noApproval.reason, "PHASE_APPROVAL_REQUIRED");
      const settleDigest = actuationValidationDigest("settlement-finalize", "tx-1");
      const settled = domain.finalizeSettlement({ transactionId: "tx-1", humanApprovalRef: "human-1", validationDigest: settleDigest });
      assert.equal(settled.ok, true, JSON.stringify(settled));
      const again = domain.finalizeSettlement({ transactionId: "tx-1", humanApprovalRef: "human-1", validationDigest: settleDigest });
      assert.equal(again.ok, false);
      assert.equal(again.reason, "ALREADY_SETTLED");
      const releaseDigest = actuationValidationDigest("chargeback-release", "tx-1");
      assert.equal(domain.releaseChargebackHold({ transactionId: "tx-1" }).escalated, true);
      assert.equal(domain.releaseChargebackHold({ transactionId: "tx-1", humanApprovalRef: "human-1", validationDigest: releaseDigest }).ok, true);
      const relAgain = domain.releaseChargebackHold({ transactionId: "tx-1", humanApprovalRef: "human-1", validationDigest: releaseDigest });
      assert.equal(relAgain.reason, "ALREADY_RELEASED");
      assert.equal(domain.getSettlementSummary().settledCount, 1);
      assert.equal(domain.listHeldChargebacks().length, 0);
    });
  });

  it("blocks settlement on over-charge and unresolved fraud HARD-hold", () => {
    withTempStore((store) => {
      const domain = new Isic6619Domain(store);
      readyTransaction(domain, "tx-over", { authorized: 5000, settlement: 6000 });
      const overDigest = actuationValidationDigest("settlement-finalize", "tx-over");
      const over = domain.finalizeSettlement({ transactionId: "tx-over", humanApprovalRef: "h", validationDigest: overDigest });
      assert.equal(over.reason, "SETTLEMENT_EXCEEDS_AUTHORIZED");
      readyTransaction(domain, "tx-fraud");
      assert.equal(domain.screenFraud({ transactionId: "tx-fraud", verdict: "unresolved" }).ok, true);
      const fraudDigest = actuationValidationDigest("settlement-finalize", "tx-fraud");
      const fraud = domain.finalizeSettlement({ transactionId: "tx-fraud", humanApprovalRef: "h", validationDigest: fraudDigest });
      assert.equal(fraud.reason, "FRAUD_FLAG_UNRESOLVED");
      const relDigest = actuationValidationDigest("chargeback-release", "tx-fraud");
      assert.equal(domain.releaseChargebackHold({ transactionId: "tx-fraud", humanApprovalRef: "h", validationDigest: relDigest }).reason, "FRAUD_FLAG_UNRESOLVED");
    });
  });

  it("persists across reload and detects audit-chain tampering", () => {
    const dir = mkdtempSync(join(process.env.TMPDIR ?? "/tmp", "isic6619-reload-"));
    const dbPath = join(dir, "isic6619.db");
    try {
      const first = new SqliteIsic6619Store(dbPath);
      const domain1 = new Isic6619Domain(first);
      readyTransaction(domain1, "tx-9");
      assert.equal(domain1.verifyAuditChain().ok, true);
      first.close();
      const second = new SqliteIsic6619Store(dbPath);
      const domain2 = new Isic6619Domain(second);
      assert.equal(domain2.verifyAuditChain().ok, true);
      assert.equal(domain2.getSettlementSummary().settledCount, 0);
      second.db.prepare("DELETE FROM audit_ledger WHERE sequence = 2").run();
      // Deleting a middle row breaks prev-hash linkage for subsequent rows (or truncates the tail).
      const check = second.verifyAuditChain();
      assert.equal(check.ok, false);
      second.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("roundtrips ISO 8583 0100/0110/0200/0210/0400/0410 structurally", () => {
    const sandbox = new SandboxCardRailAdapter();
    const wire0100 = sandbox.buildAuthorizationRequest({
      syntheticPan: SYNTHETIC_PAN, amountMinor: 5000, mcc: "5411", transmissionDateTime: "1221000000", stan: "000001",
    });
    const decoded = decodeIso8583(wire0100);
    assert.equal(decoded.mti, "0100");
    assert.equal(decoded.fields[4], "000000005000");
    const receipt = sandbox.processAuthorization(wire0100, {
      amountMinor: 5000, dailyLimitMinor: 50000, dailySpendUsedMinor: 0, mcc: "5411", restrictedMccs: new Set(["7995"]), cardBlocked: false,
    });
    assert.equal(receipt.approved, true);
    assert.match(receipt.cardRef, /^tok_[0-9a-f]{24}$/);
    assert.ok(!JSON.stringify(receipt).includes(SYNTHETIC_PAN));
    const wire0200 = sandbox.buildFinancialRequest({ amountMinor: 5000, stan: "000002", transmissionDateTime: "1221000000" });
    assert.equal(decodeIso8583(wire0200).mti, "0200");
    const wire0210 = encodeIso8583({ mti: "0210", fields: { 3: "000000", 4: "000000005000", 7: "1221000000", 11: "000002", 39: "00" } });
    assert.equal(decodeIso8583(wire0210).fields[39], "00");
    const wire0400 = sandbox.buildReversalRequest({ stan: "000003", transmissionDateTime: "1221000000", retrievalReference: "SBX000000001" });
    assert.equal(decodeIso8583(wire0400).mti, "0400");
    const wire0410 = encodeIso8583({ mti: "0410", fields: { 3: "000000", 7: "1221000000", 11: "000003", 39: "00" } });
    assert.equal(decodeIso8583(wire0410).fields[39], "00");
  });

  it("refuses the live card-scheme rail fail-closed", () => {
    const live = new LiveCardSchemeRailAdapter();
    assert.equal(live.requiresOwner, true);
    assert.equal(live.egressPermitted, false);
    assert.equal(live.gate, "VISA-MASTERCARD-SCHEME-BIN-PCI-DSS");
    assert.throws(() => live.processAuthorization(), /VISA-MASTERCARD-SCHEME-BIN-PCI-DSS/);
  });
});

describe("runtime facade wires domain guards and durable store", () => {
  it("rejects raw PAN, unknown jurisdiction and unapproved actuation; persists across reopen", () => {
    const dir = mkdtempSync(join(process.env.TMPDIR ?? "/tmp", "isic6619-runtime-"));
    const dbPath = join(dir, "runtime.db");
    try {
      const runtime = createDomainOsdkRuntime({ dbPath });
      // Raw PAN in a non-intake field -> fail closed.
      const rawPan = runtime.executeAction("intake-transaction", "VALIDATE_AND_EXECUTE", {
        transactionId: "tx-raw", jurisdictionIso3: SYNTHETIC_PAN, authorizedAmountMinor: 100, settlementAmountMinor: 100, egressPermitted: false,
      });
      assert.equal(rawPan.ok, false);
      assert.equal(rawPan.reason, "UNKNOWN_JURISDICTION");
      // Unknown ISO3 jurisdiction -> fail closed.
      const unknownJur = runtime.executeAction("intake-transaction", "VALIDATE_AND_EXECUTE", {
        transactionId: "tx-fra", jurisdictionIso3: "FRA", authorizedAmountMinor: 100, settlementAmountMinor: 100, egressPermitted: false,
      });
      assert.equal(unknownJur.ok, false);
      assert.equal(unknownJur.reason, "UNKNOWN_JURISDICTION");
      // Intake a valid transaction, then actuation without approval escalates. VALIDATE_ONLY returns a digest.
      const intake = runtime.executeAction("intake-transaction", "VALIDATE_AND_EXECUTE", {
        transactionId: "tx-rt", jurisdictionIso3: "USA", authorizedAmountMinor: 5000, settlementAmountMinor: 5000, syntheticPan: SYNTHETIC_PAN, egressPermitted: false,
      });
      assert.equal(intake.ok, true, JSON.stringify(intake));
      assert.ok(!JSON.stringify(runtime.listObjects("CardTransaction")).includes(SYNTHETIC_PAN));
      const dry = runtime.executeAction("finalize-settlement", "VALIDATE_ONLY", {
        settlementNumber: "USA-STL-tx-rt", transactionId: "tx-rt", jurisdictionIso3: "USA", amountMinor: 5000, egressPermitted: false,
      });
      assert.equal(dry.ok, false);
      assert.equal(dry.escalated, true);
      assert.equal(dry.reason, "PHASE_APPROVAL_REQUIRED");
      assert.match(dry.receipt?.validationDigest ?? "", /^[0-9a-f]{64}$/);
      const noApproval = runtime.executeAction("finalize-settlement", "VALIDATE_AND_EXECUTE", {
        settlementNumber: "USA-STL-tx-rt", transactionId: "tx-rt", jurisdictionIso3: "USA", amountMinor: 5000, egressPermitted: false,
      });
      assert.equal(noApproval.ok, false);
      assert.equal(noApproval.escalated, true);
      runtime.close();
      // Reopen: durable rows and audit chain survive.
      const reopened = createDomainOsdkRuntime({ dbPath });
      assert.ok(reopened.listObjects("CardTransaction").length >= 1);
      assert.equal(reopened.verifyAuditChain().ok, true);
      assert.equal(reopened.getJurisdictionCoverage(["USA", "FRA"]).covered, 1);
      assert.equal(reopened.getSettlementSummary().settledCount, 0);
      reopened.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

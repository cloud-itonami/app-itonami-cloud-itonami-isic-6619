import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SoftwareTestHsmAdapter,
  HardwareHsmGateAdapter,
  HARDWARE_HSM_DESCRIPTORS,
  hardwareHsmDescriptorFor,
  evaluatePciDssPosture,
  PCI_HSM_GATE,
  HsmGateError,
  HsmPortError,
  type PciArchitectureFacts,
} from "./pci-hsm-ontology.mts";

const SYNTHETIC_PAN = "4111111111111111";

function goodFacts(overrides: Partial<PciArchitectureFacts> = {}): PciArchitectureFacts {
  return {
    storesRawPan: false,
    usesTokenization: true,
    tlsMinVersion: "1.2",
    hsmBacked: true,
    auditHashChain: true,
    networkSegregated: true,
    saqScope: "SAQ-D",
    hasQsaAoc: true,
    hasAccessControl: true,
    hasMfa: true,
    hasMalwareProtection: true,
    hasSecureSoftwareLifecycle: true,
    hasPhysicalRestrictions: true,
    hasVulnerabilityScanning: true,
    hasIncidentResponsePlan: true,
    hasEncryptionAtRest: true,
    hasKeyManagement: true,
    ...overrides,
  };
}

describe("SoftwareTestHsmAdapter (non-fips-test-only)", () => {
  it("tokenizes a synthetic PAN without returning the full PAN", () => {
    const hsm = new SoftwareTestHsmAdapter();
    const handle = hsm.createKeyHandle("tokenize");
    const result = hsm.tokenizePan(handle, SYNTHETIC_PAN);
    assert.match(result.token, /^tok_[0-9a-f]{24}$/);
    assert.equal(result.binPrefix6, "411111");
    assert.equal(result.last4, "1111");
    assert.equal(result.luhnValid, true);
    assert.equal(result.hsmMode, "non-fips-test-only");
    assert.ok(!result.token.includes(SYNTHETIC_PAN));
  });

  it("is tagged non-fips and not PCI validated", () => {
    const hsm = new SoftwareTestHsmAdapter();
    assert.equal(hsm.hsmMode, "non-fips-test-only");
    assert.equal(hsm.fipsLevel, "non-fips-test-only");
    assert.equal(hsm.pciValidated, false);
    assert.equal(hsm.requiresOwner, false);
    assert.equal(hsm.egressPermitted, false);
  });

  it("rejects a Luhn-invalid PAN and an unknown handle", () => {
    const hsm = new SoftwareTestHsmAdapter();
    const handle = hsm.createKeyHandle("tok");
    assert.throws(() => hsm.tokenizePan(handle, "4111111111111112"), HsmPortError);
    assert.throws(() => hsm.tokenizePan("hsm-test-nope-00", SYNTHETIC_PAN), HsmPortError);
  });

  it("computes and verifies an HMAC-SHA256 test MAC", () => {
    const hsm = new SoftwareTestHsmAdapter();
    const handle = hsm.createKeyHandle("mac");
    const payload = Buffer.from("iso8583-loopback-mac-test", "utf8");
    const mac = hsm.computeMac(handle, payload);
    assert.equal(mac.algorithm, "HMAC-SHA256-software-test-adapter");
    assert.equal(hsm.verifyMac(handle, payload, mac.macHex), true);
    assert.equal(hsm.verifyMac(handle, Buffer.from("tampered"), mac.macHex), false);
  });

  it("computes an opaque ARPC from ARQC and ARC", () => {
    const hsm = new SoftwareTestHsmAdapter();
    const handle = hsm.createKeyHandle("arpc");
    const arpc = hsm.computeArpc(handle, "1122334455667788", "0000");
    assert.match(arpc.arpcHex, /^[0-9a-f]{16}$/);
    assert.equal(arpc.arcHex, "0000");
    assert.throws(() => hsm.computeArpc(handle, "zz", "0000"), HsmPortError);
  });

  it("translates a PIN block opaquely without exposing plaintext", () => {
    const hsm = new SoftwareTestHsmAdapter();
    const src = hsm.createKeyHandle("pin-src");
    const dst = hsm.createKeyHandle("pin-dst");
    const translated = hsm.translatePinBlockOpaque(src, dst, "04123456789ABCDE");
    assert.ok(translated.opaquePinBlockBlob.startsWith("pinblk-opaque-v1:"));
    assert.equal(translated.srcKeyHandle, src);
    assert.equal(translated.dstKeyHandle, dst);
  });

  it("exposes no secret export surface", () => {
    const hsm = new SoftwareTestHsmAdapter();
    const names = Object.getOwnPropertyNames(hsm);
    assert.ok(!names.some((n) => /secret|keymaterial|export/i.test(n)));
    assert.equal((hsm as unknown as Record<string, unknown>)["exportKey"], undefined);
  });
});

describe("HardwareHsmGateAdapter (fail-closed)", () => {
  it("refuses every operation with requiresOwner and the FIPS gate", () => {
    const gate = new HardwareHsmGateAdapter();
    assert.equal(gate.requiresOwner, true);
    assert.equal(gate.gate, PCI_HSM_GATE);
    assert.equal(gate.pciValidated, false);
    const ops: Array<() => unknown> = [
      () => gate.tokenizePan("h", SYNTHETIC_PAN),
      () => gate.computeMac("h", Buffer.from("x")),
      () => gate.verifyMac("h", Buffer.from("x"), "0000"),
      () => gate.computeArpc("h", "1122334455667788", "0000"),
      () => gate.translatePinBlockOpaque("a", "b", "04123456789ABCDE"),
    ];
    for (const op of ops) {
      assert.throws(op, (err: unknown) => {
        assert.ok(err instanceof HsmGateError);
        assert.equal(err.requiresOwner, true);
        assert.equal(err.gate, "FIPS-140-3-HSM-PCI-DSS-V4");
        return true;
      });
    }
  });

  it("lists vendor metadata descriptors without claiming validation", () => {
    assert.ok(HARDWARE_HSM_DESCRIPTORS.length >= 5);
    for (const d of HARDWARE_HSM_DESCRIPTORS) {
      assert.equal(d.fipsValidated, false);
      assert.ok(d.vendor.length > 0);
    }
    assert.equal(hardwareHsmDescriptorFor("thales-payshield").vendor, "Thales");
    assert.equal(hardwareHsmDescriptorFor("apple-secure-enclave").vendor, "Apple");
  });
});

describe("evaluatePciDssPosture (PCI-DSS v4.0.1 readiness)", () => {
  it("evaluates all 12 requirements", () => {
    const posture = evaluatePciDssPosture(goodFacts({ hasQsaAoc: false }));
    assert.equal(posture.requirements.length, 12);
    assert.deepEqual(posture.requirements.map((r) => r.requirement), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    assert.equal(posture.standard, "PCI-DSS-v4.0.1");
  });

  it("never claims certification without a QSA AOC", () => {
    const posture = evaluatePciDssPosture(goodFacts({ hasQsaAoc: false }));
    assert.equal(posture.pciCertified, false);
    assert.equal(posture.certifiedClaimPermitted, false);
    assert.equal(posture.aocVerificationRequiresOwner, true);
  });

  it("hard-fails when raw PAN storage is declared", () => {
    const posture = evaluatePciDssPosture(goodFacts({ storesRawPan: true }));
    assert.equal(posture.hardFail, true);
    assert.equal(posture.pciCertified, false);
    assert.ok(posture.criticalGaps >= 1);
  });

  it("hard-fails when TLS minimum is below 1.2", () => {
    const posture = evaluatePciDssPosture(goodFacts({ tlsMinVersion: "1.1" }));
    assert.equal(posture.hardFail, true);
    assert.equal(posture.pciCertified, false);
  });

  it("marks a fully-evidenced posture and keeps AOC verification owner-gated", () => {
    const posture = evaluatePciDssPosture(goodFacts());
    assert.equal(posture.gaps, 0);
    assert.equal(posture.criticalGaps, 0);
    assert.equal(posture.pciCertified, true);
    assert.equal(posture.aocVerificationRequiresOwner, true);
    assert.equal(posture.requiresOwner, true);
  });
});


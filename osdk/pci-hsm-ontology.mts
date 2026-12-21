import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { luhnValid } from "./domain.mts";

/**
 * PCI-DSS v4.0.1 readiness evaluator + non-exportable HSM key-custody port.
 *
 * ADR-0093 custody invariants:
 * - Only opaque key handle strings ever cross this boundary. No raw
 *   key material, PAN, track data, PIN plaintext, CVV or PIN block
 *   plaintext is accepted, returned, persisted or logged here.
 * - SoftwareTestHsmAdapter is a test-only software stand-in whose
 *   secret lives in a private closure field with no export method.
 *   It is explicitly tagged non-fips-test-only and pciValidated=false.
 *   It must never be described as FIPS 140-3 validated or PCI certified.
 * - HardwareHsmGateAdapter is strictly fail-closed. Live hardware HSM,
 *   CloudHSM and payment-cryptography services require an owner gate
 *   (requiresOwner=true, gate FIPS-140-3-HSM-PCI-DSS-V4). Metadata
 *   descriptors are supplied for planning only; no attestation is faked.
 * - evaluatePciDssPosture is a readiness evaluator, not certification.
 *   pciCertified stays false unless hasQsaAoc is true and there are
 *   zero gaps, and even then AOC verification remains requiresOwner.
 */

export const PCI_HSM_GATE = "FIPS-140-3-HSM-PCI-DSS-V4" as const;
export const SOFTWARE_TEST_HSM_MODE = "non-fips-test-only" as const;

export class HsmGateError extends Error {
  readonly requiresOwner = true as const;
  readonly gate = PCI_HSM_GATE;
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "HsmGateError";
    this.code = code;
  }
}

export class HsmPortError extends Error {
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "HsmPortError";
    this.code = code;
  }
}

export interface TokenizePanResult {
  readonly token: string;
  readonly binPrefix6: string;
  readonly last4: string;
  readonly luhnValid: boolean;
  readonly hsmMode: string;
  readonly keyHandle: string;
}

export interface MacResult {
  readonly macHex: string;
  readonly algorithm: string;
  readonly hsmMode: string;
  readonly keyHandle: string;
}

export interface ArpcResult {
  readonly arpcHex: string;
  readonly arcHex: string;
  readonly hsmMode: string;
  readonly keyHandle: string;
}

export interface PinBlockTranslateResult {
  readonly opaquePinBlockBlob: string;
  readonly srcKeyHandle: string;
  readonly dstKeyHandle: string;
  readonly hsmMode: string;
}

export interface HsmPort {
  readonly name: string;
  readonly hsmMode: string;
  readonly fipsLevel: string;
  readonly pciValidated: boolean;
  readonly requiresOwner: boolean;
  readonly egressPermitted: boolean;
  tokenizePan(opaqueKeyHandle: string, syntheticPan: string): TokenizePanResult;
  computeMac(opaqueKeyHandle: string, payloadBytes: Uint8Array): MacResult;
  verifyMac(opaqueKeyHandle: string, payloadBytes: Uint8Array, macHex: string): boolean;
  computeArpc(opaqueKeyHandle: string, arqcHex: string, arcHex: string): ArpcResult;
  translatePinBlockOpaque(srcHandle: string, dstHandle: string, opaquePinBlockHex: string): PinBlockTranslateResult;
}

function assertHex(value: string, label: string, expectedBytes?: number): string {
  const v = value.trim().toLowerCase();
  if (!/^[0-9a-f]*$/.test(v) || v.length % 2 !== 0) {
    throw new HsmPortError(label + " must be even-length hex", "INVALID_HEX");
  }
  if (expectedBytes !== undefined && v.length !== expectedBytes * 2) {
    throw new HsmPortError(label + " must be " + expectedBytes + " bytes", "INVALID_HEX_LENGTH");
  }
  return v;
}

function hmacHex(key: Buffer, data: string): string {
  return createHmac("sha256", key).update(data, "utf8").digest("hex");
}

/**
 * Ephemeral software test HSM. The master secret is generated with a
 * CSPRNG, held only in a #private field, and never exported. Per-handle
 * keys are derived inside the closure and discarded after each call.
 * Tagged non-fips-test-only; not PCI validated; no certification claim.
 */
export class SoftwareTestHsmAdapter implements HsmPort {
  readonly name = "software-test-hsm" as const;
  readonly hsmMode = SOFTWARE_TEST_HSM_MODE;
  readonly fipsLevel = "non-fips-test-only" as const;
  readonly pciValidated = false as const;
  readonly requiresOwner = false as const;
  readonly egressPermitted = false as const;
  #secret: Buffer;
  #handles: Set<string>;

  constructor() {
    this.#secret = randomBytes(32);
    this.#handles = new Set<string>();
  }

  createKeyHandle(label?: string): string {
    const clean = (label ?? "test-key").replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 32) || "test-key";
    const handle = "hsm-test-" + clean + "-" + randomBytes(8).toString("hex");
    this.#handles.add(handle);
    return handle;
  }

  #derivedKey(opaqueKeyHandle: string): Buffer {
    if (!this.#handles.has(opaqueKeyHandle)) {
      throw new HsmPortError("unknown opaque key handle", "UNKNOWN_KEY_HANDLE");
    }
    return Buffer.from(hmacHex(this.#secret, "derive-v1:" + opaqueKeyHandle), "hex");
  }

  tokenizePan(opaqueKeyHandle: string, syntheticPan: string): TokenizePanResult {
    const key = this.#derivedKey(opaqueKeyHandle);
    const digits = syntheticPan.replace(/[ -]/g, "");
    if (!/^\d{13,19}$/.test(digits)) {
      throw new HsmPortError("synthetic PAN must be 13-19 digits", "INVALID_PAN_FORMAT");
    }
    if (!luhnValid(digits)) {
      throw new HsmPortError("synthetic PAN failed Luhn check", "LUHN_INVALID");
    }
    const token = "tok_" + hmacHex(key, "tokenize-v1:" + digits).slice(0, 24);
    return {
      token: token,
      binPrefix6: digits.slice(0, 6),
      last4: digits.slice(-4),
      luhnValid: true,
      hsmMode: this.hsmMode,
      keyHandle: opaqueKeyHandle,
    };
  }

  computeMac(opaqueKeyHandle: string, payloadBytes: Uint8Array): MacResult {
    const key = this.#derivedKey(opaqueKeyHandle);
    const macHex = createHmac("sha256", key).update(Buffer.from(payloadBytes)).digest("hex");
    return { macHex: macHex, algorithm: "HMAC-SHA256-software-test-adapter", hsmMode: this.hsmMode, keyHandle: opaqueKeyHandle };
  }

  verifyMac(opaqueKeyHandle: string, payloadBytes: Uint8Array, macHex: string): boolean {
    const expected = this.computeMac(opaqueKeyHandle, payloadBytes).macHex;
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(assertHex(macHex, "macHex"), "hex");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  }

  computeArpc(opaqueKeyHandle: string, arqcHex: string, arcHex: string): ArpcResult {
    const key = this.#derivedKey(opaqueKeyHandle);
    const arqc = assertHex(arqcHex, "arqcHex", 8);
    const arc = assertHex(arcHex, "arcHex", 2);
    const arpcHex = hmacHex(key, "arpc-v1:" + arqc + ":" + arc).slice(0, 16);
    return { arpcHex: arpcHex, arcHex: arc, hsmMode: this.hsmMode, keyHandle: opaqueKeyHandle };
  }

  translatePinBlockOpaque(srcHandle: string, dstHandle: string, opaquePinBlockHex: string): PinBlockTranslateResult {
    this.#derivedKey(srcHandle);
    const dstKey = this.#derivedKey(dstHandle);
    const opaque = assertHex(opaquePinBlockHex, "opaquePinBlockHex", 8);
    const iv = randomBytes(12);
    const cipher = createHmac("sha256", dstKey);
    cipher.update("pinblk-translate-v1:" + srcHandle + ":" + opaque, "utf8");
    const tag = cipher.digest().subarray(0, 8);
    const blob = "pinblk-opaque-v1:" + iv.toString("hex") + ":" + tag.toString("hex") + ":" + opaque;
    return { opaquePinBlockBlob: blob, srcKeyHandle: srcHandle, dstKeyHandle: dstHandle, hsmMode: this.hsmMode };
  }
}

export type HardwareHsmVendorKey =
  | "thales-payshield"
  | "utimaco"
  | "aws-cloudhsm-payment-cryptography"
  | "android-strongbox"
  | "apple-secure-enclave";

export interface HardwareHsmDescriptor {
  readonly vendorKey: HardwareHsmVendorKey;
  readonly vendor: string;
  readonly productFamily: string;
  readonly fipsValidated: boolean;
  readonly fipsLevel: string;
  readonly note: string;
}

export const HARDWARE_HSM_DESCRIPTORS: readonly HardwareHsmDescriptor[] = [
  { vendorKey: "thales-payshield", vendor: "Thales", productFamily: "payShield payment HSM", fipsValidated: false, fipsLevel: "unknown-requires-owner-verification", note: "Metadata only; validation level and firmware must be verified by the owner/QSA." },
  { vendorKey: "utimaco", vendor: "Utimaco", productFamily: "SecurityServer payment HSM", fipsValidated: false, fipsLevel: "unknown-requires-owner-verification", note: "Metadata only; validation level and firmware must be verified by the owner/QSA." },
  { vendorKey: "aws-cloudhsm-payment-cryptography", vendor: "AWS", productFamily: "CloudHSM / Payment Cryptography", fipsValidated: false, fipsLevel: "unknown-requires-owner-verification", note: "Metadata only; service module validation must be verified by the owner/QSA." },
  { vendorKey: "android-strongbox", vendor: "Google Android", productFamily: "StrongBox Keymaster", fipsValidated: false, fipsLevel: "unknown-requires-owner-verification", note: "Metadata only; per-device attestation must be verified by the owner." },
  { vendorKey: "apple-secure-enclave", vendor: "Apple", productFamily: "Secure Enclave", fipsValidated: false, fipsLevel: "unknown-requires-owner-verification", note: "Metadata only; this adapter makes no FIPS or PCI claim for Secure Enclave." },
];

export function hardwareHsmDescriptorFor(vendorKey: HardwareHsmVendorKey): HardwareHsmDescriptor {
  const found = HARDWARE_HSM_DESCRIPTORS.find((d) => d.vendorKey === vendorKey);
  if (!found) throw new HsmPortError("unknown hardware HSM vendor key", "UNKNOWN_VENDOR");
  return found;
}

/** Strictly fail-closed hardware gate. Every operation refuses. */
export class HardwareHsmGateAdapter implements HsmPort {
  readonly name = "hardware-hsm-gate" as const;
  readonly hsmMode = "hardware-gate-closed" as const;
  readonly fipsLevel = "unknown-requires-owner-verification" as const;
  readonly pciValidated = false as const;
  readonly requiresOwner = true as const;
  readonly egressPermitted = false as const;
  readonly gate = PCI_HSM_GATE;
  readonly descriptor: HardwareHsmDescriptor;

  constructor(descriptor?: HardwareHsmDescriptor) {
    this.descriptor = descriptor ?? HARDWARE_HSM_DESCRIPTORS[0];
  }

  #refuse(operation: string): never {
    throw new HsmGateError(
      "HardwareHsmGateAdapter." + operation + " refused fail-closed (requiresOwner=true, gate=" + PCI_HSM_GATE + "). Live hardware HSM / CloudHSM / payment-cryptography requires owner-gated, attested infrastructure; no attestation is faked here.",
      "HARDWARE_HSM_GATE_CLOSED",
    );
  }

  tokenizePan(_opaqueKeyHandle?: string, _syntheticPan?: string): never { return this.#refuse("tokenizePan"); }
  computeMac(_opaqueKeyHandle?: string, _payloadBytes?: Uint8Array): never { return this.#refuse("computeMac"); }
  verifyMac(_opaqueKeyHandle?: string, _payloadBytes?: Uint8Array, _macHex?: string): never { return this.#refuse("verifyMac"); }
  computeArpc(_opaqueKeyHandle?: string, _arqcHex?: string, _arcHex?: string): never { return this.#refuse("computeArpc"); }
  translatePinBlockOpaque(_srcHandle?: string, _dstHandle?: string, _opaquePinBlockHex?: string): never { return this.#refuse("translatePinBlockOpaque"); }
}

// ---------------------------------------------------------------------------
// PCI-DSS v4.0.1 twelve-requirement readiness evaluator
// ---------------------------------------------------------------------------

export type SaqScope = "SAQ-A" | "SAQ-A-EP" | "SAQ-D";
export type TlsMinVersion = "1.0" | "1.1" | "1.2" | "1.3";

export interface PciArchitectureFacts {
  readonly storesRawPan: boolean;
  readonly usesTokenization: boolean;
  readonly tlsMinVersion: TlsMinVersion | string;
  readonly hsmBacked: boolean;
  readonly auditHashChain: boolean;
  readonly networkSegregated: boolean;
  readonly saqScope: SaqScope;
  readonly hasQsaAoc: boolean;
  readonly hasAccessControl?: boolean;
  readonly hasMfa?: boolean;
  readonly hasMalwareProtection?: boolean;
  readonly hasSecureSoftwareLifecycle?: boolean;
  readonly hasPhysicalRestrictions?: boolean;
  readonly hasVulnerabilityScanning?: boolean;
  readonly hasIncidentResponsePlan?: boolean;
  readonly hasEncryptionAtRest?: boolean;
  readonly hasKeyManagement?: boolean;
}

export type RequirementStatus = "met" | "gap" | "critical-gap";

export interface PciRequirementAssessment {
  readonly requirement: number;
  readonly title: string;
  readonly status: RequirementStatus;
  readonly evidence: string;
  readonly remediation: string;
}

export interface PciPostureAssessment {
  readonly standard: string;
  readonly saqScope: SaqScope;
  readonly pciCertified: boolean;
  readonly certifiedClaimPermitted: boolean;
  readonly aocVerificationRequiresOwner: boolean;
  readonly requiresOwner: boolean;
  readonly hardFail: boolean;
  readonly criticalGaps: number;
  readonly gaps: number;
  readonly requirements: readonly PciRequirementAssessment[];
  readonly assessmentVersion: string;
}

function tlsAtLeast12(version: TlsMinVersion | string): boolean {
  const v = String(version).trim();
  if (v === "1.2" || v === "1.3") return true;
  if (v === "TLSv1.2" || v === "TLSv1.3") return true;
  return false;
}

export function evaluatePciDssPosture(facts: PciArchitectureFacts): PciPostureAssessment {
  const tlsOk = tlsAtLeast12(facts.tlsMinVersion);
  const hardFail = facts.storesRawPan === true || !tlsOk;
  const req = (
    requirement: number,
    title: string,
    met: boolean,
    critical: boolean,
    evidence: string,
    remediation: string,
  ): PciRequirementAssessment => ({
    requirement: requirement,
    title: title,
    status: met ? "met" : critical ? "critical-gap" : "gap",
    evidence: evidence,
    remediation: met ? "none" : remediation,
  });

  const requirements: PciRequirementAssessment[] = [
    req(1, "Install and maintain network security controls", facts.networkSegregated && tlsOk, !tlsOk,
      "networkSegregated=" + String(facts.networkSegregated) + ", tlsMinVersion=" + String(facts.tlsMinVersion),
      "Segment the cardholder data environment and enforce TLS 1.2 or higher on all transit paths."),
    req(2, "Apply secure configurations to all system components", tlsOk && !facts.storesRawPan, !tlsOk || facts.storesRawPan,
      "tlsMinVersion=" + String(facts.tlsMinVersion) + ", storesRawPan=" + String(facts.storesRawPan),
      "Harden configurations, remove vendor defaults, and keep TLS below 1.2 disabled."),
    req(3, "Protect stored account data", !facts.storesRawPan && facts.usesTokenization, facts.storesRawPan || !facts.usesTokenization,
      "storesRawPan=" + String(facts.storesRawPan) + ", usesTokenization=" + String(facts.usesTokenization),
      "Never store raw PAN. Tokenize immediately and retain only tok_ references and opaque key handles."),
    req(4, "Protect cardholder data in transit over open, public networks", tlsOk, !tlsOk,
      "tlsMinVersion=" + String(facts.tlsMinVersion),
      "Encrypt CHD in transit with TLS 1.2 or higher and trusted, pinned certificates."),
    req(5, "Protect all systems and networks from malicious software", facts.hasMalwareProtection === true, false,
      "hasMalwareProtection=" + String(facts.hasMalwareProtection === true),
      "Deploy and maintain anti-malware protections appropriate to the environment."),
    req(6, "Develop and maintain secure systems and software", facts.hasSecureSoftwareLifecycle === true, false,
      "hasSecureSoftwareLifecycle=" + String(facts.hasSecureSoftwareLifecycle === true),
      "Maintain a secure software lifecycle, patching cadence, and vulnerability management."),
    req(7, "Restrict access to system components and cardholder data by business need to know", facts.hasAccessControl === true, false,
      "hasAccessControl=" + String(facts.hasAccessControl === true),
      "Restrict CDE access by least privilege and documented business need."),
    req(8, "Identify users and authenticate access to system components", facts.hasMfa === true, false,
      "hasMfa=" + String(facts.hasMfa === true),
      "Require unique IDs and MFA for access into the CDE."),
    req(9, "Restrict physical access to cardholder data", facts.hasPhysicalRestrictions === true, false,
      "hasPhysicalRestrictions=" + String(facts.hasPhysicalRestrictions === true),
      "Restrict physical access and media handling for the CDE."),
    req(10, "Log and monitor all access to system components and cardholder data", facts.auditHashChain, false,
      "auditHashChain=" + String(facts.auditHashChain),
      "Ship tamper-evident, hash-chained audit logs to a monitored store."),
    req(11, "Test security of systems and networks regularly", facts.hasVulnerabilityScanning === true, false,
      "hasVulnerabilityScanning=" + String(facts.hasVulnerabilityScanning === true),
      "Run vulnerability scans, penetration tests, and change detection on cadence."),
    req(12, "Support information security with organizational policies and programs", facts.hasIncidentResponsePlan === true && facts.hasQsaAoc, false,
      "hasIncidentResponsePlan=" + String(facts.hasIncidentResponsePlan === true) + ", hasQsaAoc=" + String(facts.hasQsaAoc),
      "Maintain policies, incident response, and a QSA assessment where certification is claimed."),
  ];

  const criticalGaps = requirements.filter((r) => r.status === "critical-gap").length;
  const gaps = requirements.filter((r) => r.status !== "met").length;
  const certified = facts.hasQsaAoc === true && criticalGaps === 0 && gaps === 0 && !hardFail;

  return {
    standard: "PCI-DSS-v4.0.1",
    saqScope: facts.saqScope,
    pciCertified: certified,
    certifiedClaimPermitted: certified,
    aocVerificationRequiresOwner: true,
    requiresOwner: true,
    hardFail: hardFail,
    criticalGaps: criticalGaps,
    gaps: gaps,
    requirements: requirements,
    assessmentVersion: "pci-dss-v4.0.1-readiness-1",
  };
}


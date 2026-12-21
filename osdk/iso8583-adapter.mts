import { createHash } from "node:crypto";
import { tokenizeSyntheticPan, luhnValid } from "./domain.mts";

/**
 * ISO 8583 structural codec + issuer <-> acquirer sandbox rail adapter.
 *
 * - MTIs 0100/0110 (authorization request/response), 0200/0210
 *   (financial/capture), 0400/0410 (reversal/dispute) with a 64-bit
 *   primary bitmap (hex), LL/LLL length-prefixed fields, integer
 *   minor-unit Field 4 (amount), Field 39 response code.
 * - Field 2 (PAN) is handled structurally only for encoding: a
 *   synthetic test PAN is Luhn-checked and immediately tokenized to
 *   `tok_<sha256-prefix>`; the raw PAN is never stored, returned, or
 *   logged by this adapter.
 * - SandboxCardRailAdapter performs a deterministic zero-egress
 *   roundtrip: encode 0100 -> decode -> policy evaluate -> encode
 *   0110 -> record receipt, and can encode 0200 financial and
 *   0400 reversal messages for settlement/chargeback flows.
 * - LiveCardSchemeRailAdapter is strictly fail-closed:
 *   requiresOwner=true, gate "VISA-MASTERCARD-SCHEME-BIN-PCI-DSS".
 *   Live card schemes, BIN sponsorship, Visa/Mastercard membership,
 *   PCI-DSS, HSM and live Stripe credentials are never touched here.
 */

export const LIVE_RAIL_GATE = "VISA-MASTERCARD-SCHEME-BIN-PCI-DSS" as const;

export const SUPPORTED_MTIS = ["0800", "0810", "0100", "0110", "0200", "0210", "0400", "0410"] as const;
export type IsoMti = (typeof SUPPORTED_MTIS)[number];

// Field formats: fixed-length numeric/alpha, LL (2-digit length), LLL (3-digit length).
const FIELD_FORMATS: Readonly<Record<number, { kind: "fixed" | "LL" | "LLL"; length?: number }>> = {
  2: { kind: "LL", length: 19 },
  3: { kind: "fixed", length: 6 },
  4: { kind: "fixed", length: 12 },
  7: { kind: "fixed", length: 10 },
  11: { kind: "fixed", length: 6 },
  12: { kind: "fixed", length: 6 },
  13: { kind: "fixed", length: 4 },
  14: { kind: "fixed", length: 4 },
  18: { kind: "fixed", length: 4 },
  32: { kind: "LL", length: 11 },
  35: { kind: "LL", length: 37 },
  37: { kind: "fixed", length: 12 },
  39: { kind: "fixed", length: 2 },
  41: { kind: "fixed", length: 8 },
  42: { kind: "fixed", length: 15 },
  43: { kind: "LLL", length: 40 },
  48: { kind: "LLL", length: 99 },
  49: { kind: "fixed", length: 3 },
  70: { kind: "fixed", length: 3 },
};

export interface Iso8583Message {
  readonly mti: IsoMti;
  readonly fields: Readonly<Record<number, string>>;
}

function isSupportedMti(mti: string): mti is IsoMti {
  return (SUPPORTED_MTIS as readonly string[]).includes(mti);
}

function bitmapHexForBits(bits: readonly boolean[]): string {
  let hex = "";
  for (let i = 0; i < 64; i += 4) {
    const nibble = bits.slice(i, i + 4).reduce((acc, bit, j) => acc + (bit ? 1 << (3 - j) : 0), 0);
    hex += nibble.toString(16).toUpperCase();
  }
  return hex;
}

function bitmapForFields(fieldNumbers: readonly number[]): string {
  const primary = new Array<boolean>(64).fill(false);
  const secondary = new Array<boolean>(64).fill(false);
  let hasSecondary = false;
  for (const n of fieldNumbers) {
    if (n < 2 || n > 128) throw new Error(`ISO8583: field ${n} outside bitmap range 2..128`);
    if (n <= 64) primary[n - 1] = true;
    else { secondary[n - 65] = true; hasSecondary = true; }
  }
  if (hasSecondary) primary[0] = true;
  const primaryHex = bitmapHexForBits(primary);
  return hasSecondary ? primaryHex + bitmapHexForBits(secondary) : primaryHex;
}

function fieldsFromBitmap(bitmapHex: string): number[] {
  if (!/^[0-9A-Fa-f]{16}$/.test(bitmapHex)) {
    throw new Error("ISO8583: primary bitmap must be 16 hex characters");
  }
  const fields: number[] = [];
  for (let bit = 1; bit <= 64; bit += 1) {
    const byteIndex = Math.floor((bit - 1) / 8);
    const byte = parseInt(bitmapHex.slice(byteIndex * 2, byteIndex * 2 + 2), 16);
    const mask = 1 << (7 - ((bit - 1) % 8));
    if ((byte & mask) !== 0) fields.push(bit);
  }
  return fields;
}

function encodeField(number: number, value: string): string {
  const format = FIELD_FORMATS[number];
  if (!format) throw new Error(`ISO8583: unsupported field ${number}`);
  if (format.kind === "fixed") {
    const expected = format.length ?? 0;
    if (value.length !== expected) {
      throw new Error(`ISO8583: field ${number} must be ${expected} chars, got ${value.length}`);
    }
    return value;
  }
  if (format.kind === "LL") {
    if (value.length > 99) throw new Error(`ISO8583: field ${number} exceeds LL length`);
    return `${String(value.length).padStart(2, "0")}${value}`;
  }
  if (value.length > 999) throw new Error(`ISO8583: field ${number} exceeds LLL length`);
  return `${String(value.length).padStart(3, "0")}${value}`;
}

function decodeField(wire: string, offset: { value: number }, number: number): string {
  const format = FIELD_FORMATS[number];
  if (!format) throw new Error(`ISO8583: unsupported field ${number}`);
  if (format.kind === "fixed") {
    const length = format.length ?? 0;
    const value = wire.slice(offset.value, offset.value + length);
    if (value.length !== length) throw new Error(`ISO8583: truncated field ${number}`);
    offset.value += length;
    return value;
  }
  const prefixLength = format.kind === "LL" ? 2 : 3;
  const prefix = wire.slice(offset.value, offset.value + prefixLength);
  if (!/^\d+$/.test(prefix)) throw new Error(`ISO8583: invalid length prefix for field ${number}`);
  const length = Number(prefix);
  const start = offset.value + prefixLength;
  const value = wire.slice(start, start + length);
  if (value.length !== length) throw new Error(`ISO8583: truncated field ${number}`);
  offset.value = start + length;
  return value;
}

function formatAmountMinor(amountMinor: number): string {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error("ISO8583: Field 4 amount must be a non-negative integer minor-unit amount");
  }
  return String(amountMinor).padStart(12, "0");
}

/** Structural encoder. Field 2 carries the (already tokenized or synthetic) PAN value as supplied. */
export function encodeIso8583(message: Iso8583Message): string {
  if (!isSupportedMti(message.mti)) throw new Error(`ISO8583: unsupported MTI ${message.mti}`);
  const fieldNumbers = Object.keys(message.fields).map(Number).sort((a, b) => a - b);
  const bitmap = bitmapForFields(fieldNumbers);
  let body = "";
  for (const n of fieldNumbers) {
    const raw = message.fields[n] ?? "";
    const value = n === 4 ? formatAmountMinor(Number(raw)) : raw;
    body += encodeField(n, value);
  }
  return `${message.mti}${bitmap}${body}`;
}

/** Structural decoder. Field 2 is returned only as supplied on the wire; callers must tokenize immediately. */
export function decodeIso8583(wire: string): Iso8583Message {
  if (wire.length < 20) throw new Error("ISO8583: message too short for MTI + primary bitmap");
  const mti = wire.slice(0, 4);
  if (!isSupportedMti(mti)) throw new Error(`ISO8583: unsupported MTI ${mti}`);
  const bitmap = wire.slice(4, 20);
  let fieldNumbers = fieldsFromBitmap(bitmap);
  const offset = { value: 20 };
  if (fieldNumbers.includes(1)) {
    const secondaryFields = fieldsFromBitmap(wire.slice(20, 36)).map((n) => n + 64);
    fieldNumbers = fieldNumbers.filter((n) => n !== 1).concat(secondaryFields);
    offset.value = 36;
  }
  const fields: Record<number, string> = {};
  for (const n of fieldNumbers) fields[n] = decodeField(wire, offset, n);
  if (offset.value !== wire.length) {
    throw new Error(`ISO8583: trailing ${wire.length - offset.value} chars after last field`);
  }
  return { mti, fields };
}

export interface AuthorizationPolicyInput {
  readonly amountMinor: number;
  readonly dailyLimitMinor: number;
  readonly dailySpendUsedMinor: number;
  readonly mcc: string;
  readonly restrictedMccs: ReadonlySet<string>;
  readonly cardBlocked: boolean;
}

export type AuthorizationPolicyDecision =
  | { readonly approved: true }
  | { readonly approved: false; readonly responseCode: string; readonly reason: string };

/** Policy evaluation mirroring the governor checks relevant to an authorization. */
export function evaluateAuthorizationPolicy(input: AuthorizationPolicyInput): AuthorizationPolicyDecision {
  if (input.cardBlocked) return { approved: false, responseCode: "04", reason: "CARD_BLOCKED" };
  if (input.restrictedMccs.has(input.mcc)) {
    return { approved: false, responseCode: "57", reason: "MCC_RESTRICTED" };
  }
  if (input.dailyLimitMinor > 0 && input.dailySpendUsedMinor + input.amountMinor > input.dailyLimitMinor) {
    return { approved: false, responseCode: "65", reason: "VELOCITY_LIMIT_EXCEEDED" };
  }
  return { approved: true };
}

export interface SandboxRailReceipt {
  readonly requestMti: string;
  readonly responseMti: string;
  readonly cardRef: string;
  readonly amountMinor: number;
  readonly responseCode: string;
  readonly approved: boolean;
  readonly reversalMti?: string;
  readonly requestDigest: string;
  readonly responseDigest: string;
}

/**
 * Deterministic sandbox rail: encode 0100 -> decode -> policy
 * evaluate -> encode 0110 -> record receipt. Zero network egress.
 * The synthetic PAN is tokenized immediately after decode and is
 * never stored or returned raw; only `tok_<sha256-prefix>` leaves
 * this adapter.
 */
export class SandboxCardRailAdapter {
  readonly name = "sandbox-card-rail" as const;
  readonly egressPermitted = false as const;
  readonly requiresOwner = false as const;
  private readonly receipts: SandboxRailReceipt[] = [];

  buildAuthorizationRequest(input: {
    syntheticPan: string;
    amountMinor: number;
    mcc: string;
    transmissionDateTime: string;
    stan: string;
    retrievalReference?: string;
  }): string {
    const digits = input.syntheticPan.replace(/[ -]/g, "");
    if (!luhnValid(digits)) throw new Error("SandboxCardRailAdapter: synthetic PAN failed Luhn check");
    return encodeIso8583({
      mti: "0100",
      fields: {
        2: digits,
        3: "000000",
        4: formatAmountMinor(input.amountMinor),
        7: input.transmissionDateTime,
        11: input.stan,
        18: input.mcc,
        32: "SANDBOXACQ",
        37: input.retrievalReference ?? `SBX${input.stan.padStart(9, "0")}`,
        49: "392",
      },
    });
  }

  processAuthorization(wire0100: string, policy: AuthorizationPolicyInput): SandboxRailReceipt {
    const decoded = decodeIso8583(wire0100);
    if (decoded.mti !== "0100") throw new Error(`SandboxCardRailAdapter: expected 0100, got ${decoded.mti}`);
    const panOnWire = decoded.fields[2];
    if (!panOnWire) throw new Error("SandboxCardRailAdapter: Field 2 PAN missing");
    // Tokenize immediately; raw PAN digits are discarded after this line.
    const { cardRef } = tokenizeSyntheticPan(panOnWire);
    const amountMinor = Number(decoded.fields[4] ?? "0");
    const decision = evaluateAuthorizationPolicy({ ...policy, amountMinor });
    const responseCode = decision.approved ? "00" : decision.responseCode;
    const wire0110 = encodeIso8583({
      mti: "0110",
      fields: {
        3: decoded.fields[3] ?? "000000",
        4: decoded.fields[4] ?? formatAmountMinor(amountMinor),
        7: decoded.fields[7] ?? "0101000000",
        11: decoded.fields[11] ?? "000001",
        37: decoded.fields[37] ?? "SBX000000001",
        39: responseCode,
      },
    });
    const receipt: SandboxRailReceipt = {
      requestMti: "0100",
      responseMti: "0110",
      cardRef,
      amountMinor,
      responseCode,
      approved: decision.approved,
      requestDigest: createHash("sha256").update(wire0100.replace(panOnWire, cardRef), "utf8").digest("hex"),
      responseDigest: createHash("sha256").update(wire0110, "utf8").digest("hex"),
    };
    this.receipts.push(receipt);
    return receipt;
  }

  buildFinancialRequest(input: { amountMinor: number; stan: string; transmissionDateTime: string }): string {
    return encodeIso8583({
      mti: "0200",
      fields: {
        3: "000000",
        4: formatAmountMinor(input.amountMinor),
        7: input.transmissionDateTime,
        11: input.stan,
        32: "SANDBOXACQ",
        49: "392",
      },
    });
  }

  buildReversalRequest(input: { stan: string; transmissionDateTime: string; retrievalReference: string }): string {
    return encodeIso8583({
      mti: "0400",
      fields: {
        3: "000000",
        7: input.transmissionDateTime,
        11: input.stan,
        37: input.retrievalReference,
        49: "392",
      },
    });
  }

  listReceipts(): readonly SandboxRailReceipt[] {
    return [...this.receipts];
  }
}

/** Live scheme rail: strictly fail-closed. No Visa/Mastercard/BIN/PCI-DSS/HSM/Stripe access exists here. */
export class LiveCardSchemeRailAdapter {
  readonly name = "live-card-scheme-rail" as const;
  readonly egressPermitted = false as const;
  readonly requiresOwner = true as const;
  readonly gate = LIVE_RAIL_GATE;

  private refuse(operation: string): never {
    throw new Error(
      `LiveCardSchemeRailAdapter: ${operation} refused fail-closed ` +
        `(requiresOwner=true, gate=${LIVE_RAIL_GATE}, egressPermitted=false). ` +
        "Live card schemes / BIN sponsorship / Visa & Mastercard membership / PCI-DSS / HSM / live Stripe credentials require an owner gate.",
    );
  }

  processAuthorization(): never {
    return this.refuse("processAuthorization");
  }

  sponsorBin(): never {
    return this.refuse("sponsorBin");
  }
}

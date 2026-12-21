import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createServer as netCreateServer, connect as netConnect } from "node:net";
import { createServer as tlsCreateServer, connect as tlsConnect, type TLSSocket, type TlsOptions } from "node:tls";
import { execFileSync } from "node:child_process";
import { decodeIso8583, encodeIso8583, type Iso8583Message } from "./iso8583-adapter.mts";
import { luhnValid, RAW_PAN_PATTERN } from "./domain.mts";
import type { HsmPort } from "./pci-hsm-ontology.mts";

/**
 * Real ISO 8583-over-TCP/TLS loopback switch engine.
 *
 * - Wire framing is a 2-byte big-endian length prefix over TLS 1.2+.
 * - The server pins an ephemeral loopback-only test CA generated in a
 *   temp dir. Clients connect with rejectUnauthorized true and the
 *   pinned CA. rejectUnauthorized false is never used.
 * - Non-loopback listen or connect always throws SwitchGateError with
 *   requiresOwner true. Live card-scheme links stay fail-closed behind
 *   gate FIPS-140-3-HSM-PCI-DSS-V4-SCHEME-LINK.
 * - STAN deduplication persists in a node:sqlite WAL table
 *   switch_stan_ledger keyed by terminal, STAN, MTI and tx date.
 *   A duplicate returns Field 39 code 94.
 * - Field 2 PANs are tokenized through the supplied HsmPort before
 *   any persistence. Only tok_ references and digests are stored.
 *   Raw PAN bytes never enter the ledger, receipts, or logs here.
 */

export const SWITCH_GATE = "FIPS-140-3-HSM-PCI-DSS-V4-SCHEME-LINK" as const;
export const MAX_FRAME_BYTES = 8192 as const;
export const LOOPBACK_HOSTS: readonly string[] = ["127.0.0.1", "::1", "localhost"];

export class SwitchGateError extends Error {
  readonly requiresOwner = true as const;
  readonly gate = SWITCH_GATE;
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "SwitchGateError";
    this.code = code;
  }
}

export class SwitchFrameError extends Error {
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "SwitchFrameError";
    this.code = code;
  }
}

export function assertLoopbackHost(host: string): void {
  if (!LOOPBACK_HOSTS.includes(host)) {
    throw new SwitchGateError(
      "refused non-loopback host " + host + " (requiresOwner=true, gate=" + SWITCH_GATE + ", egressPermitted=false). Live scheme links require owner-gated infrastructure.",
      "NON_LOOPBACK_REFUSED",
    );
  }
}

export function frameIsoMessage(wire: string): Buffer {
  const body = Buffer.from(wire, "utf8");
  if (body.length < 1 || body.length > MAX_FRAME_BYTES) {
    throw new SwitchFrameError("frame length " + body.length + " outside 1.." + MAX_FRAME_BYTES, "FRAME_LENGTH_OUT_OF_RANGE");
  }
  const prefix = Buffer.alloc(2);
  prefix.writeUInt16BE(body.length, 0);
  return Buffer.concat([prefix, body]);
}

export class FrameDecoder {
  #buffer: Buffer = Buffer.alloc(0);
  #dead = false;

  push(chunk: Buffer): string[] {
    if (this.#dead) throw new SwitchFrameError("frame decoder already failed", "DECODER_DEAD");
    this.#buffer = Buffer.concat([this.#buffer, chunk]);
    const out: string[] = [];
    try {
      while (this.#buffer.length >= 2) {
        const len = this.#buffer.readUInt16BE(0);
        if (len < 1 || len > MAX_FRAME_BYTES) {
          throw new SwitchFrameError("declared frame length " + len + " outside 1.." + MAX_FRAME_BYTES, "FRAME_LENGTH_OUT_OF_RANGE");
        }
        if (this.#buffer.length < 2 + len) break;
        const body = this.#buffer.subarray(2, 2 + len).toString("utf8");
        out.push(body);
        this.#buffer = this.#buffer.subarray(2 + len);
      }
    } catch (err) {
      this.#dead = true;
      throw err;
    }
    return out;
  }

  bufferedBytes(): number { return this.#buffer.length; }
}

export interface StanLedgerEntry {
  readonly terminalId: string;
  readonly stan: string;
  readonly mti: string;
  readonly txDate: string;
  readonly responseCode: string;
  readonly cardToken: string;
  readonly requestDigest: string;
  readonly recordedAt: string;
}

export class StanLedger {
  readonly db: DatabaseSync;
  readonly path: string;

  constructor(path: string) {
    this.path = path;
    this.db = new DatabaseSync(path);
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA synchronous = FULL;");
    this.db.exec(
      "CREATE TABLE IF NOT EXISTS switch_stan_ledger (" +
      "terminal_id TEXT NOT NULL, stan TEXT NOT NULL, mti TEXT NOT NULL, tx_date TEXT NOT NULL, " +
      "response_code TEXT NOT NULL, card_token TEXT NOT NULL, request_digest TEXT NOT NULL, recorded_at TEXT NOT NULL, " +
      "PRIMARY KEY (terminal_id, stan, mti, tx_date));",
    );
  }

  find(terminalId: string, stan: string, mti: string, txDate: string): StanLedgerEntry | undefined {
    const row = this.db.prepare(
      "SELECT terminal_id, stan, mti, tx_date, response_code, card_token, request_digest, recorded_at FROM switch_stan_ledger WHERE terminal_id=? AND stan=? AND mti=? AND tx_date=?",
    ).get(terminalId, stan, mti, txDate) as Record<string, unknown> | undefined;
    if (!row) return undefined;
    return {
      terminalId: String(row.terminal_id), stan: String(row.stan), mti: String(row.mti), txDate: String(row.tx_date),
      responseCode: String(row.response_code), cardToken: String(row.card_token),
      requestDigest: String(row.request_digest), recordedAt: String(row.recorded_at),
    };
  }

  record(entry: StanLedgerEntry): StanLedgerEntry {
    this.db.prepare(
      "INSERT INTO switch_stan_ledger (terminal_id, stan, mti, tx_date, response_code, card_token, request_digest, recorded_at) VALUES (?,?,?,?,?,?,?,?)",
    ).run(entry.terminalId, entry.stan, entry.mti, entry.txDate, entry.responseCode, entry.cardToken, entry.requestDigest, entry.recordedAt);
    return entry;
  }

  count(): number {
    const row = this.db.prepare("SELECT COUNT(*) AS c FROM switch_stan_ledger").get() as { c: number };
    return Number(row.c);
  }

  close(): void { this.db.close(); }
}

export function tokenizeField2(hsm: HsmPort, keyHandle: string, panOnWire: string): { token: string; binPrefix6: string; last4: string } {
  const result = hsm.tokenizePan(keyHandle, panOnWire);
  return { token: result.token, binPrefix6: result.binPrefix6, last4: result.last4 };
}

export interface SwitchReceipt {
  readonly requestMti: string;
  readonly responseMti: string;
  readonly responseCode: string;
  readonly stan: string;
  readonly terminalId: string;
  readonly cardToken: string;
  readonly requestDigest: string;
  readonly duplicate: boolean;
}

export interface SwitchHandlerOptions {
  readonly hsm: HsmPort;
  readonly keyHandle: string;
  readonly ledger: StanLedger;
  readonly terminalId?: string;
  readonly authorizedAmountMinor?: number;
  readonly cardBlocked?: boolean;
}

function digestOfWire(wire: string, panOnWire?: string): string {
  const scrubbed = panOnWire ? wire.split(panOnWire).join("tok_scrubbed") : wire;
  return createHash("sha256").update(scrubbed, "utf8").digest("hex");
}

function baseResponseFields(req: Iso8583Message): Record<number, string> {
  const f: Record<number, string> = {};
  if (req.fields[3]) f[3] = req.fields[3];
  if (req.fields[4]) f[4] = req.fields[4];
  if (req.fields[7]) f[7] = req.fields[7];
  if (req.fields[11]) f[11] = req.fields[11];
  if (req.fields[37]) f[37] = req.fields[37];
  if (req.fields[41]) f[41] = req.fields[41];
  if (req.fields[42]) f[42] = req.fields[42];
  if (req.fields[49]) f[49] = req.fields[49];
  return f;
}

export function handleSwitchMessage(wire: string, opts: SwitchHandlerOptions): { responseWire: string; receipt: SwitchReceipt } {
  const decoded = decodeIso8583(wire);
  const terminalId = opts.terminalId ?? decoded.fields[41] ?? "LOOPBACK-TERM-001";
  const stan = decoded.fields[11] ?? "000001";
  const txDate = (decoded.fields[13] ?? "").slice(0, 4) || (decoded.fields[7] ?? "").slice(0, 4) || "0101";
  const panOnWire = decoded.fields[2];
  let cardToken = "";
  if (panOnWire) {
    const digits = panOnWire.replace(/[ -]/g, "");
    if (!luhnValid(digits)) {
      const bad = encodeIso8583({ mti: "0110", fields: { ...baseResponseFields(decoded), 39: "05" } } as Iso8583Message);
      return { responseWire: bad, receipt: { requestMti: decoded.mti, responseMti: "0110", responseCode: "05", stan: stan, terminalId: terminalId, cardToken: "", requestDigest: digestOfWire(wire, panOnWire), duplicate: false } };
    }
    cardToken = tokenizeField2(opts.hsm, opts.keyHandle, panOnWire).token;
  }
  const requestDigest = digestOfWire(wire, panOnWire);
  const existing = opts.ledger.find(terminalId, stan, decoded.mti, txDate);
  if (existing) {
    const dupMti = decoded.mti === "0800" ? "0810" : decoded.mti === "0100" ? "0110" : decoded.mti === "0200" ? "0210" : "0410";
    const dupWire = encodeIso8583({ mti: dupMti, fields: { ...baseResponseFields(decoded), 39: "94" } } as Iso8583Message);
    return { responseWire: dupWire, receipt: { requestMti: decoded.mti, responseMti: dupMti, responseCode: "94", stan: stan, terminalId: terminalId, cardToken: existing.cardToken, requestDigest: requestDigest, duplicate: true } };
  }

  let responseMti: Iso8583Message["mti"] = "0110";
  let responseCode = "00";
  const fields: Record<number, string> = baseResponseFields(decoded);

  if (decoded.mti === "0800") {
    responseMti = "0810";
    const code70 = decoded.fields[70] ?? "301";
    fields[70] = code70;
    responseCode = "00";
  } else if (decoded.mti === "0100") {
    responseMti = "0110";
    if (opts.cardBlocked) {
      responseCode = "05";
    } else if (opts.authorizedAmountMinor !== undefined && Number(decoded.fields[4] ?? "0") > opts.authorizedAmountMinor) {
      responseCode = "51";
    } else {
      responseCode = "00";
    }
  } else if (decoded.mti === "0200") {
    responseMti = "0210";
    const amount = Number(decoded.fields[4] ?? "0");
    if (opts.authorizedAmountMinor !== undefined && amount > opts.authorizedAmountMinor) {
      responseCode = "51";
    } else {
      responseCode = "00";
    }
  } else if (decoded.mti === "0400") {
    responseMti = "0410";
    responseCode = "00";
  } else {
    throw new SwitchFrameError("unsupported request MTI " + decoded.mti + " for switch handling", "UNSUPPORTED_MTI");
  }
  fields[39] = responseCode;
  const responseWire = encodeIso8583({ mti: responseMti, fields: fields });
  opts.ledger.record({
    terminalId: terminalId, stan: stan, mti: decoded.mti, txDate: txDate,
    responseCode: responseCode, cardToken: cardToken, requestDigest: requestDigest,
    recordedAt: new Date().toISOString(),
  });
  return {
    responseWire: responseWire,
    receipt: {
      requestMti: decoded.mti, responseMti: responseMti, responseCode: responseCode,
      stan: stan, terminalId: terminalId, cardToken: cardToken, requestDigest: requestDigest, duplicate: false,
    },
  };
}

export interface LoopbackTestTlsMaterial {
  readonly dir: string;
  readonly caCertPath: string;
  readonly serverCertPath: string;
  readonly serverKeyPath: string;
  readonly caCertPem: string;
}

/** Generate an ephemeral loopback test CA + server cert in a temp dir via openssl. */
export function generateLoopbackTestTlsMaterial(parentDir?: string): LoopbackTestTlsMaterial {
  const base = parentDir ?? join(tmpdir(), "iso8583-loopback-tls-");
  const dir = mkdtempSync(base);
  const caKey = join(dir, "ca.key.pem");
  const caCert = join(dir, "ca.cert.pem");
  const srvKey = join(dir, "server.key.pem");
  const srvCsr = join(dir, "server.csr.pem");
  const srvCert = join(dir, "server.cert.pem");
  const ext = join(dir, "server.ext.cnf");
  writeFileSync(ext, "subjectAltName=IP:127.0.0.1,DNS:localhost\nbasicConstraints=CA:FALSE\nkeyUsage=digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n");
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-keyout", caKey, "-out", caCert, "-days", "2", "-nodes", "-subj", "/CN=Iso8583LoopbackTestCA"], { stdio: "ignore" });
  execFileSync("openssl", ["req", "-newkey", "rsa:2048", "-keyout", srvKey, "-out", srvCsr, "-nodes", "-subj", "/CN=localhost"], { stdio: "ignore" });
  execFileSync("openssl", ["x509", "-req", "-in", srvCsr, "-CA", caCert, "-CAkey", caKey, "-CAcreateserial", "-out", srvCert, "-days", "2", "-sha256", "-extfile", ext], { stdio: "ignore" });
  return { dir: dir, caCertPath: caCert, serverCertPath: srvCert, serverKeyPath: srvKey, caCertPem: readFileSync(caCert, "utf8") };
}

export function cleanupLoopbackTestTlsMaterial(material: LoopbackTestTlsMaterial): void {
  rmSync(material.dir, { recursive: true, force: true });
}

export interface LoopbackSwitchServer {
  readonly host: string;
  readonly port: number;
  close(): Promise<void>;
}

export async function startLoopbackTlsSwitchServer(opts: {
  readonly host?: string;
  readonly material: LoopbackTestTlsMaterial;
  readonly handler: SwitchHandlerOptions;
  readonly readTimeoutMs?: number;
}): Promise<LoopbackSwitchServer> {
  const host = opts.host ?? "127.0.0.1";
  assertLoopbackHost(host);
  if (!existsSync(opts.material.serverKeyPath) || !existsSync(opts.material.serverCertPath)) {
    throw new SwitchFrameError("loopback TLS material missing", "TLS_MATERIAL_MISSING");
  }
  const tlsOptions: TlsOptions = {
    key: readFileSync(opts.material.serverKeyPath),
    cert: readFileSync(opts.material.serverCertPath),
    minVersion: "TLSv1.2",
    maxVersion: "TLSv1.3",
  };
  const sockets = new Set<TLSSocket>();
  const decoderBySocket = new Map<TLSSocket, FrameDecoder>();

  const server = tlsCreateServer(tlsOptions, (socket) => {
    sockets.add(socket);
    const decoder = new FrameDecoder();
    decoderBySocket.set(socket, decoder);
    const timeoutMs = opts.readTimeoutMs ?? 5000;
    socket.setTimeout(timeoutMs, () => { socket.destroy(); });
    socket.on("data", (chunk: Buffer) => {
      let wires: string[];
      try {
        wires = decoder.push(chunk);
      } catch {
        socket.destroy();
        return;
      }
      for (const wire of wires) {
        try {
          const handled = handleSwitchMessage(wire, opts.handler);
          socket.write(frameIsoMessage(handled.responseWire));
        } catch {
          socket.destroy();
          return;
        }
      }
    });
    socket.on("error", () => { /* peer errors destroy the socket only */ });
    socket.on("close", () => { sockets.delete(socket); decoderBySocket.delete(socket); });
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, host, () => resolve());
  });
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new SwitchFrameError("loopback TLS server has no bound port", "SERVER_NOT_BOUND");
  }
  return {
    host: host,
    port: address.port,
    close: async () => {
      for (const s of sockets) s.destroy();
      await new Promise<void>((resolve) => { server.close(() => resolve()); });
      sockets.clear();
      decoderBySocket.clear();
    },
  };
}

export async function connectLoopbackTlsClient(opts: {
  readonly host?: string;
  readonly port: number;
  readonly material: LoopbackTestTlsMaterial;
  readonly servername?: string;
}): Promise<TLSSocket> {
  const host = opts.host ?? "127.0.0.1";
  assertLoopbackHost(host);
  return await new Promise<TLSSocket>((resolve, reject) => {
    const socket = tlsConnect({
      host: host,
      port: opts.port,
      ca: opts.material.caCertPem,
      servername: opts.servername ?? "localhost",
      rejectUnauthorized: true,
      minVersion: "TLSv1.2",
    }, () => resolve(socket));
    socket.once("error", reject);
  });
}

export async function sendFramedOverSocket(socket: TLSSocket, wire: string, timeoutMs = 5000): Promise<string> {
  const decoder = new FrameDecoder();
  return await new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => { cleanup(); reject(new SwitchFrameError("timed out waiting for switch response", "READ_TIMEOUT")); }, timeoutMs);
    const onData = (chunk: Buffer) => {
      let wires: string[];
      try { wires = decoder.push(chunk); } catch (err) { cleanup(); reject(err instanceof Error ? err : new SwitchFrameError(String(err), "FRAME_ERROR")); return; }
      if (wires.length > 0) { cleanup(); resolve(wires[0]); }
    };
    const onError = (err: Error) => { cleanup(); reject(err); };
    const cleanup = () => {
      clearTimeout(timer);
      socket.off("data", onData);
      socket.off("error", onError);
    };
    socket.on("data", onData);
    socket.on("error", onError);
    socket.write(frameIsoMessage(wire));
  });
}

/**
 * Fail-closed live scheme link stub. Real scheme TCP/TLS connections
 * require owner-gated, attested infrastructure and always refuse here.
 */
export class LiveIso8583SchemeLink {
  readonly name = "live-iso8583-scheme-link" as const;
  readonly egressPermitted = false as const;
  readonly requiresOwner = true as const;
  readonly gate = SWITCH_GATE;

  connect(): never {
    throw new SwitchGateError(
      "LiveIso8583SchemeLink.connect refused fail-closed (requiresOwner=true, gate=" + SWITCH_GATE + "). Live card-scheme TCP/TLS switch links require owner-gated, attested infrastructure.",
      "SCHEME_LINK_GATE_CLOSED",
    );
  }

  listenOnNonLoopback(host: string): never {
    assertLoopbackHost(host);
    throw new SwitchGateError(
      "LiveIso8583SchemeLink.listenOnNonLoopback refused fail-closed (requiresOwner=true, gate=" + SWITCH_GATE + ").",
      "SCHEME_LINK_GATE_CLOSED",
    );
  }
}

export function assertNoRawPanInText(text: string): boolean {
  return !RAW_PAN_PATTERN.test(text);
}



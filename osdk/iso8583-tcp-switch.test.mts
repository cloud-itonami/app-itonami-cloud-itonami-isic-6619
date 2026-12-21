import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { encodeIso8583, decodeIso8583 } from "./iso8583-adapter.mts";
import { SoftwareTestHsmAdapter } from "./pci-hsm-ontology.mts";
import {
  StanLedger,
  FrameDecoder,
  frameIsoMessage,
  assertLoopbackHost,
  handleSwitchMessage,
  generateLoopbackTestTlsMaterial,
  cleanupLoopbackTestTlsMaterial,
  startLoopbackTlsSwitchServer,
  connectLoopbackTlsClient,
  sendFramedOverSocket,
  LiveIso8583SchemeLink,
  SwitchGateError,
  SwitchFrameError,
  MAX_FRAME_BYTES,
  assertNoRawPanInText,
} from "./iso8583-tcp-switch.mts";

const SYNTHETIC_PAN = "4111111111111111";
const TX_DT = "1221120000";

function makeHandler(dbPath: string) {
  const hsm = new SoftwareTestHsmAdapter();
  const keyHandle = hsm.createKeyHandle("switch-tokenize");
  const ledger = new StanLedger(dbPath);
  return { hsm, keyHandle, ledger, handler: { hsm, keyHandle, ledger, terminalId: "TERM0001", authorizedAmountMinor: 100000 } };
}

describe("framing (2-byte big-endian length prefix)", () => {
  it("frames and decodes a roundtrip", () => {
    const decoder = new FrameDecoder();
    const wire = encodeIso8583({ mti: "0100", fields: { 2: SYNTHETIC_PAN, 3: "000000", 4: "000000010000", 7: TX_DT, 11: "000101", 41: "TERM0001" } });
    const frames = decoder.push(frameIsoMessage(wire));
    assert.equal(frames.length, 1);
    assert.equal(decodeIso8583(frames[0]).mti, "0100");
  });

  it("rejects an over-length declared frame", () => {
    const decoder = new FrameDecoder();
    const header = Buffer.alloc(2);
    header.writeUInt16BE(MAX_FRAME_BYTES + 1, 0);
    assert.throws(() => decoder.push(header), SwitchFrameError);
  });

  it("rejects a frame-length encoder overflow", () => {
    assert.throws(() => frameIsoMessage("x".repeat(MAX_FRAME_BYTES + 1)), SwitchFrameError);
  });
});

describe("loopback gate", () => {
  it("refuses non-loopback hosts fail-closed", () => {
    assert.throws(() => assertLoopbackHost("192.0.2.10"), (err: unknown) => {
      assert.ok(err instanceof SwitchGateError);
      assert.equal(err.requiresOwner, true);
      assert.equal(err.gate, "FIPS-140-3-HSM-PCI-DSS-V4-SCHEME-LINK");
      return true;
    });
    assert.doesNotThrow(() => assertLoopbackHost("127.0.0.1"));
  });

  it("live scheme link stays fail-closed", () => {
    const live = new LiveIso8583SchemeLink();
    assert.equal(live.requiresOwner, true);
    assert.throws(() => live.connect(), SwitchGateError);
  });
});

describe("handleSwitchMessage (in-process switch semantics)", () => {
  it("answers 0800 echo/sign-on with 0810 and Field 70", () => {
    const dir = mkdtempSync(join(tmpdir(), "iso8583-switch-unit-"));
    try {
      const { handler, ledger } = makeHandler(join(dir, "ledger.db"));
      const wire0800 = encodeIso8583({ mti: "0800", fields: { 7: TX_DT, 11: "000201", 70: "301" } });
      const { responseWire, receipt } = handleSwitchMessage(wire0800, handler);
      const decoded = decodeIso8583(responseWire);
      assert.equal(decoded.mti, "0810");
      assert.equal(decoded.fields[70], "301");
      assert.equal(decoded.fields[39], "00");
      assert.equal(receipt.responseCode, "00");
      ledger.close();
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("tokenizes 0100, returns 0110/00, and flags a duplicate STAN with 94", () => {
    const dir = mkdtempSync(join(tmpdir(), "iso8583-switch-unit-"));
    try {
      const { handler, ledger } = makeHandler(join(dir, "ledger.db"));
      const fields = { 2: SYNTHETIC_PAN, 3: "000000", 4: "000000010000", 7: TX_DT, 11: "000301", 13: "1221", 18: "5999", 41: "TERM0001", 49: "392" };
      const first = handleSwitchMessage(encodeIso8583({ mti: "0100", fields }), handler);
      assert.equal(decodeIso8583(first.responseWire).mti, "0110");
      assert.equal(decodeIso8583(first.responseWire).fields[39], "00");
      assert.match(first.receipt.cardToken, /^tok_/);
      const dup = handleSwitchMessage(encodeIso8583({ mti: "0100", fields }), handler);
      assert.equal(decodeIso8583(dup.responseWire).fields[39], "94");
      assert.equal(dup.receipt.duplicate, true);
      ledger.close();
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("declines 0200 above the authorized amount with 51", () => {
    const dir = mkdtempSync(join(tmpdir(), "iso8583-switch-unit-"));
    try {
      const { handler, ledger } = makeHandler(join(dir, "ledger.db"));
      const wire0200 = encodeIso8583({ mti: "0200", fields: { 3: "000000", 4: "000000999999", 7: TX_DT, 11: "000401", 41: "TERM0001", 49: "392" } });
      const { responseWire } = handleSwitchMessage(wire0200, handler);
      assert.equal(decodeIso8583(responseWire).mti, "0210");
      assert.equal(decodeIso8583(responseWire).fields[39], "51");
      ledger.close();
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("answers 0400 reversal idempotently with 0410/00 then 94", () => {
    const dir = mkdtempSync(join(tmpdir(), "iso8583-switch-unit-"));
    try {
      const { handler, ledger } = makeHandler(join(dir, "ledger.db"));
      const wire0400 = encodeIso8583({ mti: "0400", fields: { 3: "000000", 7: TX_DT, 11: "000501", 37: "SBX000000301", 41: "TERM0001", 49: "392" } });
      const first = handleSwitchMessage(wire0400, handler);
      assert.equal(decodeIso8583(first.responseWire).mti, "0410");
      assert.equal(decodeIso8583(first.responseWire).fields[39], "00");
      const again = handleSwitchMessage(wire0400, handler);
      assert.equal(decodeIso8583(again.responseWire).fields[39], "94");
      ledger.close();
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe("real loopback TLS switch (issuer <-> switch <-> acquirer)", () => {
  it("runs 0800/0100/duplicate/0200/0400 over TLS and persists no raw PAN", async () => {
    const material = generateLoopbackTestTlsMaterial();
    const dir = mkdtempSync(join(tmpdir(), "iso8583-switch-tls-"));
    const dbPath = join(dir, "ledger.db");
    const { handler, ledger } = makeHandler(dbPath);
    let server: Awaited<ReturnType<typeof startLoopbackTlsSwitchServer>> | undefined;
    let client: Awaited<ReturnType<typeof connectLoopbackTlsClient>> | undefined;
    const logs: string[] = [];
    try {
      server = await startLoopbackTlsSwitchServer({ material, handler });
      client = await connectLoopbackTlsClient({ material, port: server.port });
      assert.equal(client.authorized, true);

      const wire0800 = encodeIso8583({ mti: "0800", fields: { 7: TX_DT, 11: "001001", 70: "301" } });
      const resp0800 = decodeIso8583(await sendFramedOverSocket(client, wire0800));
      logs.push("0800->" + resp0800.mti + "/39=" + resp0800.fields[39]);
      assert.equal(resp0800.mti, "0810");
      assert.equal(resp0800.fields[39], "00");

      const fields0100 = { 2: SYNTHETIC_PAN, 3: "000000", 4: "000000010000", 7: TX_DT, 11: "001002", 13: "1221", 41: "TERM0001", 49: "392" };
      const resp0100 = decodeIso8583(await sendFramedOverSocket(client, encodeIso8583({ mti: "0100", fields: fields0100 })));
      logs.push("0100->" + resp0100.mti + "/39=" + resp0100.fields[39]);
      assert.equal(resp0100.mti, "0110");
      assert.equal(resp0100.fields[39], "00");

      const dup0100 = decodeIso8583(await sendFramedOverSocket(client, encodeIso8583({ mti: "0100", fields: fields0100 })));
      logs.push("dup0100->39=" + dup0100.fields[39]);
      assert.equal(dup0100.fields[39], "94");

      const wire0200 = encodeIso8583({ mti: "0200", fields: { 3: "000000", 4: "000000010000", 7: TX_DT, 11: "001003", 41: "TERM0001", 49: "392" } });
      const resp0200 = decodeIso8583(await sendFramedOverSocket(client, wire0200));
      logs.push("0200->" + resp0200.mti + "/39=" + resp0200.fields[39]);
      assert.equal(resp0200.mti, "0210");
      assert.equal(resp0200.fields[39], "00");

      const wire0400 = encodeIso8583({ mti: "0400", fields: { 3: "000000", 7: TX_DT, 11: "001004", 37: "SBX000001002", 41: "TERM0001", 49: "392" } });
      const resp0400 = decodeIso8583(await sendFramedOverSocket(client, wire0400));
      logs.push("0400->" + resp0400.mti + "/39=" + resp0400.fields[39]);
      assert.equal(resp0400.mti, "0410");
      assert.equal(resp0400.fields[39], "00");

      assert.ok(ledger.count() >= 4);
      ledger.close();
      const dump = readFileSync(dbPath);
      assert.equal(dump.includes(Buffer.from(SYNTHETIC_PAN, "utf8")), false, "raw PAN present in SQLite dump");
      assert.equal(assertNoRawPanInText(logs.join("\n")), true);
    } finally {
      try { client?.destroy(); } catch { /* already closed */ }
      if (server) await server.close();
      try { ledger.close(); } catch { /* already closed */ }
      rmSync(dir, { recursive: true, force: true });
      cleanupLoopbackTestTlsMaterial(material);
    }
  });

  it("rejects a malformed over-length frame and closes cleanly", async () => {
    const material = generateLoopbackTestTlsMaterial();
    const dir = mkdtempSync(join(tmpdir(), "iso8583-switch-tls-"));
    const { handler, ledger } = makeHandler(join(dir, "ledger.db"));
    let server: Awaited<ReturnType<typeof startLoopbackTlsSwitchServer>> | undefined;
    let client: Awaited<ReturnType<typeof connectLoopbackTlsClient>> | undefined;
    try {
      server = await startLoopbackTlsSwitchServer({ material, handler });
      client = await connectLoopbackTlsClient({ material, port: server.port });
      const header = Buffer.alloc(2);
      header.writeUInt16BE(MAX_FRAME_BYTES + 100, 0);
      client.write(Buffer.concat([header, Buffer.from("garbage")]));
      await new Promise((resolve) => setTimeout(resolve, 300));
      assert.equal(ledger.count(), 0);
    } finally {
      try { client?.destroy(); } catch { /* already closed */ }
      if (server) await server.close();
      try { ledger.close(); } catch { /* already closed */ }
      rmSync(dir, { recursive: true, force: true });
      cleanupLoopbackTestTlsMaterial(material);
    }
  });
});


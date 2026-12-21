import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

/**
 * Durable SQLite-backed store for the ISIC-6619 card-settlement domain OSDK.
 *
 * - node:sqlite (DatabaseSync) with WAL journaling and synchronous=FULL.
 * - Zero extra dependencies.
 * - SHA-256 hash-chained audit_ledger: every entry commits to the
 *   previous entry hash (genesis = 64 zeros), so any later edit,
 *   deletion, or reordering is detectable via verifyAuditChain().
 * - `records` table holds domain object bodies as JSON; raw card
 *   numbers are never written here (the domain layer tokenizes first).
 */

const GENESIS_HASH = "0".repeat(64);

export interface AuditEntryInput {
  readonly action: string;
  readonly subject: string;
  readonly payloadDigest: string;
  readonly recordedAt?: string;
}

export interface AuditLedgerRow {
  readonly sequence: number;
  readonly action: string;
  readonly subject: string;
  readonly payloadDigest: string;
  readonly prevHash: string;
  readonly entryHash: string;
  readonly recordedAt: string;
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function auditEntryHash(
  prevHash: string,
  action: string,
  subject: string,
  payloadDigest: string,
  recordedAt: string,
): string {
  return sha256Hex([prevHash, action, subject, payloadDigest, recordedAt].join("|"));
}

export class SqliteIsic6619Store {
  readonly db: DatabaseSync;
  readonly path: string;

  constructor(path: string) {
    this.path = path;
    this.db = new DatabaseSync(path);
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA synchronous = FULL;");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS audit_ledger (
        sequence INTEGER PRIMARY KEY AUTOINCREMENT,
        action TEXT NOT NULL,
        subject TEXT NOT NULL,
        payload_digest TEXT NOT NULL,
        prev_hash TEXT NOT NULL,
        entry_hash TEXT NOT NULL,
        recorded_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS records (
        object_type TEXT NOT NULL,
        primary_key TEXT NOT NULL,
        body_json TEXT NOT NULL,
        body_digest TEXT NOT NULL,
        PRIMARY KEY (object_type, primary_key)
      );
    `);
  }

  appendAudit(input: AuditEntryInput): AuditLedgerRow {
    const recordedAt = input.recordedAt ?? new Date().toISOString();
    const last = this.db
      .prepare("SELECT entry_hash FROM audit_ledger ORDER BY sequence DESC LIMIT 1")
      .get() as { entry_hash: string } | undefined;
    const prevHash = last?.entry_hash ?? GENESIS_HASH;
    const entryHash = auditEntryHash(
      prevHash,
      input.action,
      input.subject,
      input.payloadDigest,
      recordedAt,
    );
    const info = this.db
      .prepare(
        "INSERT INTO audit_ledger (action, subject, payload_digest, prev_hash, entry_hash, recorded_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(input.action, input.subject, input.payloadDigest, prevHash, entryHash, recordedAt);
    return {
      sequence: Number(info.lastInsertRowid),
      action: input.action,
      subject: input.subject,
      payloadDigest: input.payloadDigest,
      prevHash,
      entryHash,
      recordedAt,
    };
  }

  listAudit(): AuditLedgerRow[] {
    const rows = this.db
      .prepare(
        "SELECT sequence, action, subject, payload_digest, prev_hash, entry_hash, recorded_at FROM audit_ledger ORDER BY sequence ASC",
      )
      .all() as Array<Record<string, unknown>>;
    return rows.map((row) => ({
      sequence: Number(row.sequence),
      action: String(row.action),
      subject: String(row.subject),
      payloadDigest: String(row.payload_digest),
      prevHash: String(row.prev_hash),
      entryHash: String(row.entry_hash),
      recordedAt: String(row.recorded_at),
    }));
  }

  /** Recompute the whole hash chain. Any tampering breaks the chain. */
  verifyAuditChain(): { ok: boolean; entries: number; brokenAtSequence?: number } {
    const rows = this.listAudit();
    let prevHash = GENESIS_HASH;
    for (const row of rows) {
      if (row.prevHash !== prevHash) {
        return { ok: false, entries: rows.length, brokenAtSequence: row.sequence };
      }
      const expected = auditEntryHash(
        row.prevHash,
        row.action,
        row.subject,
        row.payloadDigest,
        row.recordedAt,
      );
      if (expected !== row.entryHash) {
        return { ok: false, entries: rows.length, brokenAtSequence: row.sequence };
      }
      prevHash = row.entryHash;
    }
    return { ok: true, entries: rows.length };
  }

  putRecord(objectType: string, primaryKey: string, body: object): void {
    const bodyJson = JSON.stringify(body);
    this.db
      .prepare(
        "INSERT INTO records (object_type, primary_key, body_json, body_digest) VALUES (?, ?, ?, ?) " +
          "ON CONFLICT(object_type, primary_key) DO UPDATE SET body_json = excluded.body_json, body_digest = excluded.body_digest",
      )
      .run(objectType, primaryKey, bodyJson, sha256Hex(bodyJson));
  }

  getRecord<T = Record<string, unknown>>(objectType: string, primaryKey: string): T | undefined {
    const row = this.db
      .prepare("SELECT body_json, body_digest FROM records WHERE object_type = ? AND primary_key = ?")
      .get(objectType, primaryKey) as { body_json: string; body_digest: string } | undefined;
    if (!row) return undefined;
    if (sha256Hex(row.body_json) !== row.body_digest) {
      throw new Error(`Record body digest mismatch for ${objectType}/${primaryKey} (tamper detected)`);
    }
    return JSON.parse(row.body_json) as T;
  }

  listRecords<T = Record<string, unknown>>(objectType: string): T[] {
    const rows = this.db
      .prepare("SELECT primary_key FROM records WHERE object_type = ? ORDER BY primary_key ASC")
      .all(objectType) as Array<{ primary_key: string }>;
    return rows.map((row) => this.getRecord<T>(objectType, row.primary_key) as T);
  }

  close(): void {
    this.db.close();
  }
}

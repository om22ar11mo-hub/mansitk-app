import * as SQLite from "expo-sqlite";

/**
 * تخزين محلي حقيقي (SQLite): كاش لكل قراءة من المنصة + طابور كتابات
 * بتتنفّذ لما النت يرجع. الهدف إن التطبيق يفتح ويعرض كل حاجة من غير نت.
 */
let ready: Promise<SQLite.SQLiteDatabase> | null = null;

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync("mansitk.db");
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cache (
      key TEXT PRIMARY KEY,
      json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS outbox (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      payload TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      next_try_at INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at INTEGER NOT NULL
    );
  `);
  return db;
}

export function db(): Promise<SQLite.SQLiteDatabase> {
  if (!ready) ready = open();
  return ready;
}

export async function cacheGet<T>(key: string): Promise<{ value: T; updatedAt: number } | null> {
  try {
    const d = await db();
    const row = await d.getFirstAsync<{ json: string; updated_at: number }>(
      "SELECT json, updated_at FROM cache WHERE key = ?",
      key,
    );
    if (!row) return null;
    return { value: JSON.parse(row.json) as T, updatedAt: row.updated_at };
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown): Promise<void> {
  try {
    const d = await db();
    await d.runAsync(
      "INSERT INTO cache(key, json, updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at",
      key,
      JSON.stringify(value),
      Date.now(),
    );
  } catch {}
}

export type OutboxRow = {
  id: string;
  type: string;
  payload: string;
  attempts: number;
  next_try_at: number;
  status: string;
  created_at: number;
};

/** كتابة أوفلاين: بتتسجّل محليًا وبتتبعت لما النت يرجع. */
export async function outboxAdd(id: string, type: string, payload: unknown): Promise<void> {
  try {
    const d = await db();
    await d.runAsync(
      "INSERT OR REPLACE INTO outbox(id, type, payload, attempts, next_try_at, status, created_at) VALUES(?,?,?,0,0,'pending',?)",
      id,
      type,
      JSON.stringify(payload),
      Date.now(),
    );
  } catch {}
}

export async function outboxPending(limit = 20): Promise<OutboxRow[]> {
  try {
    const d = await db();
    return await d.getAllAsync<OutboxRow>(
      "SELECT * FROM outbox WHERE status = 'pending' AND next_try_at <= ? ORDER BY created_at ASC LIMIT ?",
      Date.now(),
      limit,
    );
  } catch {
    return [];
  }
}

export async function outboxMark(id: string, status: string, attempts: number, nextTryAt: number): Promise<void> {
  try {
    const d = await db();
    await d.runAsync("UPDATE outbox SET status = ?, attempts = ?, next_try_at = ? WHERE id = ?", status, attempts, nextTryAt, id);
  } catch {}
}

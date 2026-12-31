import { db } from "./db";

export type Note = { id: string; text: string; at: number };

/** ملاحظاتي — جدول محلي في نفس قاعدة التطبيق (بتفتح من غير نت). */
async function ensure() {
  const d = await db();
  await d.execAsync(`CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, text TEXT NOT NULL, at INTEGER NOT NULL);`);
  return d;
}

export async function listNotes(): Promise<Note[]> {
  try {
    const d = await ensure();
    const rows = await d.getAllAsync<Note>("SELECT id, text, at FROM notes ORDER BY at DESC");
    return rows;
  } catch {
    return [];
  }
}

export async function addNote(text: string): Promise<Note> {
  const note: Note = { id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text, at: Date.now() };
  const d = await ensure();
  await d.runAsync("INSERT INTO notes (id, text, at) VALUES (?, ?, ?)", note.id, note.text, note.at);
  return note;
}

export async function deleteNote(id: string): Promise<void> {
  const d = await ensure();
  await d.runAsync("DELETE FROM notes WHERE id = ?", id);
}

export async function restoreNote(note: Note): Promise<void> {
  const d = await ensure();
  await d.runAsync("INSERT OR REPLACE INTO notes (id, text, at) VALUES (?, ?, ?)", note.id, note.text, note.at);
}

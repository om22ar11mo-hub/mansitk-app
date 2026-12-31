import * as FileSystem from "expo-file-system/legacy";
import type { Book } from "./api";

// الكتب بتتحفظ جوه مساحة التطبيق الخاصة، فبتفضل موجودة بعد قفل التطبيق
// وبتشتغل من غير نت.
const DIR = `${FileSystem.documentDirectory}books/`;
const INDEX = `${FileSystem.documentDirectory}library.json`;

export type DownloadedBook = Book & { localUri: string; savedAt: number };

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(DIR);
  if (!info.exists) await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });
}

export async function listDownloads(): Promise<DownloadedBook[]> {
  try {
    const info = await FileSystem.getInfoAsync(INDEX);
    if (!info.exists) return [];
    const raw = await FileSystem.readAsStringAsync(INDEX);
    const rows = JSON.parse(raw);
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

async function writeIndex(rows: DownloadedBook[]) {
  await FileSystem.writeAsStringAsync(INDEX, JSON.stringify(rows));
}

export function fileNameFor(book: Book): string {
  return `${book.slug || book.title.replace(/[^\w-]+/g, "_").slice(0, 40)}.pdf`;
}

/** بينزّل الكتاب على الجهاز ويسجّله في قايمة «اللي حمّلته». */
export async function downloadBook(
  book: Book,
  url: string,
  onProgress?: (ratio: number) => void,
): Promise<DownloadedBook> {
  await ensureDir();
  const dest = `${DIR}${fileNameFor(book)}`;

  const res = await FileSystem.createDownloadResumable(url, dest, {}, (p) => {
    if (onProgress && p.totalBytesExpectedToWrite > 0) {
      onProgress(p.totalBytesWritten / p.totalBytesExpectedToWrite);
    }
  }).downloadAsync();

  if (!res || res.status !== 200) {
    await FileSystem.deleteAsync(dest, { idempotent: true });
    throw new Error(`التنزيل فشل (${res?.status ?? "؟"})`);
  }

  const entry: DownloadedBook = { ...book, localUri: res.uri, savedAt: Date.now() };
  const rows = (await listDownloads()).filter((b) => b.slug !== book.slug);
  await writeIndex([entry, ...rows]);
  return entry;
}

export async function removeDownload(slug: string) {
  const rows = await listDownloads();
  const target = rows.find((b) => b.slug === slug);
  if (target) await FileSystem.deleteAsync(target.localUri, { idempotent: true });
  await writeIndex(rows.filter((b) => b.slug !== slug));
}

export async function findDownload(slug: string): Promise<DownloadedBook | null> {
  const rows = await listDownloads();
  const hit = rows.find((b) => b.slug === slug);
  if (!hit) return null;
  const info = await FileSystem.getInfoAsync(hit.localUri);
  return info.exists ? hit : null;
}

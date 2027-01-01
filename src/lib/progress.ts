import * as SecureStore from "expo-secure-store";

/**
 * تقدّم القراءة — آخر صفحة وصلها الطالب في كل كتاب، محفوظة على الجهاز
 * زي الإحصائيات بالظبط: مفيش حساب ومفيش سيرفر.
 */
const KEY = "mansitk_reading_progress";

export type Progress = { page: number; total: number; at: number };
type Store = Record<string, Progress>;

async function readAll(): Promise<Store> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Store) : {};
  } catch {
    return {};
  }
}

export async function saveProgress(slug: string, page: number, total: number): Promise<void> {
  if (!slug || !page || page < 1) return;
  const all = await readAll();
  const prev = all[slug];
  // مش بنكتب نفس الصفحة كل ثانية
  if (prev && prev.page === page && prev.total === total) return;
  all[slug] = { page, total: total || prev?.total || 0, at: Date.now() };
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(all));
  } catch {}
}

export async function getProgress(slug: string): Promise<Progress | null> {
  const all = await readAll();
  return all[slug] ?? null;
}

export async function getAllProgress(): Promise<Store> {
  return readAll();
}

/** النسبة المئوية — من غير قسمة على صفر */
export function pctOf(p: Progress | null | undefined): number {
  if (!p || !p.total || p.total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((p.page / p.total) * 100)));
}

/** آخر كتاب اتقرأ — بيتعرض في «كمّل مذاكرتك» */
export async function lastRead(): Promise<{ slug: string; progress: Progress } | null> {
  const all = await readAll();
  let best: { slug: string; progress: Progress } | null = null;
  for (const [slug, progress] of Object.entries(all)) {
    if (!best || progress.at > best.progress.at) best = { slug, progress };
  }
  return best;
}

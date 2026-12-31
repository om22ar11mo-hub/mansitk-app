import { cacheGet, cacheSet } from "./db";

/**
 * قراءة أوفلاين أول: بنعرض اللي متخزّن فورًا، وبعدين بنحدّث من المنصة في الخلفية.
 * لو النت واقع، الشاشة بتفضل شغالة بالكاش بدل ما تفضل فاضية.
 */
export async function offlineFirst<T>(
  key: string,
  fetcher: () => Promise<T>,
  onData: (value: T, source: "cache" | "network") => void,
): Promise<void> {
  const hit = await cacheGet<T>(key);
  if (hit) onData(hit.value, "cache");
  try {
    const fresh = await fetcher();
    await cacheSet(key, fresh);
    onData(fresh, "network");
  } catch {
    // مفيش نت أو السيرفر واقع — الكاش اللي ظهر فوق هو اللي هيشتغل
  }
}

export async function cacheRead<T>(key: string): Promise<T | null> {
  const hit = await cacheGet<T>(key);
  return hit ? hit.value : null;
}

export async function cacheWrite(key: string, value: unknown): Promise<void> {
  await cacheSet(key, value);
}

/** نفس cacheRead، ومعاها عمر الكاش — عشان نقرر نحدّث ولا لأ. */
export async function cacheReadAge<T>(key: string): Promise<{ value: T; ageMs: number } | null> {
  const hit = await cacheGet<T>(key);
  return hit ? { value: hit.value, ageMs: Date.now() - hit.updatedAt } : null;
}

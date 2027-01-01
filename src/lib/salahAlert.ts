import * as SecureStore from "expo-secure-store";
import { readCache, getTimings } from "./prayer";
import { scheduleAlarmDaily, cancelAlarm, alarmAvailable } from "./alarm";

/**
 * «صحيني يا» — منبه الفجر بس.
 *
 * الفكرة: الطالب بيشغّله مرة واحدة من «حسابي»، وبعد كده التطبيق بيضبط منبه أندرويد
 * حقيقي كل يوم على معاد الفجر بتاع مدينته، وبيرن بصوت المنبه حتى لو التليفون صامت
 * أو الشاشة مقفولة، لأنه مش إشعار عادي — ده نفس المنبه الأصلي اللي في التطبيق.
 *
 * معاد الفجر بيتغيّر كل يوم، فبنجدّده كل مرة التطبيق يفتح ومعاه معاد النهارده.
 */

const KEY = "mansitk_fajr_alarm";
const ALARM_ID = "salah-fajr";

export async function isFajrAlarmOn(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(KEY)) === "on";
  } catch {
    return false;
  }
}

function parseHHMM(hhmm: string): { hour: number; minute: number } | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || hour > 23 || minute > 59) return null;
  return { hour, minute };
}

/** بيضبط المنبه على معاد الفجر لليوم ده. بيرجّع false لو معاد الفجر مش معروف لسه. */
export async function scheduleFajrAlarm(timings?: { fajr: string } | null): Promise<boolean> {
  if (!alarmAvailable()) return false;
  const t = timings ?? (await readCache())?.timings ?? null;
  const at = t ? parseHHMM(t.fajr) : null;
  if (!at) return false;
  return await scheduleAlarmDaily(ALARM_ID, at.hour, at.minute, "صحيني يا — الفجر");
}

/** بيشغّل «صحيني يا»: بيسجّل الاختيار وبيرمي المنبه على أقرب معاد فجر معروف. */
export async function turnOnFajrAlarm(): Promise<boolean> {
  await SecureStore.setItemAsync(KEY, "on").catch(() => {});
  const cache = await readCache();
  if (cache?.timings) return await scheduleFajrAlarm(cache.timings);
  // مفيش معاد محفوظ: بنجيب معاد النهارده لو النت متاح، وإلا بنسيب الاختيار مسجّل
  const fresh = await getTimings(cache?.cityId ?? "cairo").catch(() => null);
  if (fresh) return await scheduleFajrAlarm(fresh);
  return true;
}

export async function turnOffFajrAlarm(): Promise<void> {
  await SecureStore.setItemAsync(KEY, "off").catch(() => {});
  await cancelAlarm(ALARM_ID);
}

/**
 * بيتنادى كل مرة التطبيق يفتح ومعاه معاد الفجر: لو المنبه شغّال بيثبّته على معاد
 * النهارده، عشان مايفضلش رنّان على معاد إمبارح.
 */
export async function refreshFajrAlarm(timings: { fajr: string } | null): Promise<void> {
  if (!timings) return;
  if (!(await isFajrAlarmOn())) return;
  await scheduleFajrAlarm(timings);
}

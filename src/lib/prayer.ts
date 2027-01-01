import * as FileSystem from "expo-file-system/legacy";
import { localTimings } from "./prayerCalc";

// مواقيت الصلاة من Aladhan (مجاني، من غير مفتاح) — نفس المصدر اللي الموقع بيستخدمه.
// بنخزّن مواقيت اليوم على الجهاز، فبتشتغل من غير نت، وبنحدّثها مرة كل يوم.
const FILE = `${FileSystem.documentDirectory}prayer.json`;

export const CITIES = [
  { id: "cairo", name: "القاهرة", lat: 30.0444, lng: 31.2357 },
  { id: "giza", name: "الجيزة", lat: 30.0131, lng: 31.2089 },
  { id: "alex", name: "الإسكندرية", lat: 31.2001, lng: 29.9187 },
  { id: "mansoura", name: "المنصورة", lat: 31.0409, lng: 31.3785 },
  { id: "tanta", name: "طنطا", lat: 30.7865, lng: 31.0004 },
  { id: "zagazig", name: "الزقازيق", lat: 30.5877, lng: 31.502 },
  { id: "minya", name: "المنيا", lat: 28.1099, lng: 30.7503 },
  { id: "asyut", name: "أسيوط", lat: 27.1809, lng: 31.1837 },
];

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "ص" : "م";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export type Timings = { fajr: string; sunrise: string; dhuhr: string; asr: string; maghrib: string; isha: string };
export type PrayerCache = { dateKey: string; cityId: string; timings: Timings };

export const PRAYER_NAMES: { key: keyof Timings; label: string }[] = [
  { key: "fajr", label: "الفجر" },
  { key: "sunrise", label: "الشروق" },
  { key: "dhuhr", label: "الظهر" },
  { key: "asr", label: "العصر" },
  { key: "maghrib", label: "المغرب" },
  { key: "isha", label: "العشاء" },
];

function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function ddmmyyyy(d = new Date()) {
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
}

export async function readCache(): Promise<PrayerCache | null> {
  try {
    const info = await FileSystem.getInfoAsync(FILE);
    if (!info.exists) return null;
    return JSON.parse(await FileSystem.readAsStringAsync(FILE));
  } catch {
    return null;
  }
}

export async function setCity(cityId: string): Promise<void> {
  const cache = await readCache();
  // بنغيّر المدينة وبنمسح اليوم المخزّن عشان يتجاب من جديد
  const next = cache ? { ...cache, cityId, dateKey: "" } : null;
  await FileSystem.writeAsStringAsync(FILE, JSON.stringify(next ?? { cityId, dateKey: "", timings: null }));
}

export async function getTimings(cityId: string): Promise<Timings | null> {
  const cache = await readCache();
  const today = dateKey();

  if (cache && cache.dateKey === today && cache.cityId === cityId && cache.timings) {
    return cache.timings;
  }

  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];
  try {
    // مهلة قصيرة: لو النت واقف أو بطيء، منستناش — بنحسبها على الجهاز فورًا
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(
      `https://api.aladhan.com/v1/timings/${ddmmyyyy()}?latitude=${city.lat}&longitude=${city.lng}&method=5`,
      { signal: ctrl.signal },
    ).finally(() => clearTimeout(timer));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const t = json?.data?.timings;
    if (!t) throw new Error("لا توجد مواقيت");
    const timings: Timings = {
      fajr: String(t.Fajr).slice(0, 5),
      sunrise: String(t.Sunrise).slice(0, 5),
      dhuhr: String(t.Dhuhr).slice(0, 5),
      asr: String(t.Asr).slice(0, 5),
      maghrib: String(t.Maghrib).slice(0, 5),
      isha: String(t.Isha).slice(0, 5),
    };
    await FileSystem.writeAsStringAsync(FILE, JSON.stringify({ dateKey: today, cityId, timings }));
    return timings;
  } catch {
    // من غير نت: بنحسبها على الجهاز — عشان منبه الصلاة يضرب من غير ما يعتمد على النت
    const local = localTimings(city.lat, city.lng);
    try {
      await FileSystem.writeAsStringAsync(FILE, JSON.stringify({ dateKey: today, cityId, timings: local }));
    } catch {}
    return local;
  }
}

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** الصلاة الجاية وكام فاضل عليها. */
export function nextPrayer(timings: Timings, now = new Date()) {
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  for (const p of PRAYER_NAMES) {
    if (p.key === "sunrise") continue;
    const at = toMinutes(timings[p.key]);
    if (at > minutesNow) {
      return { label: p.label, time: timings[p.key], inMinutes: at - minutesNow };
    }
  }
  const fajr = toMinutes(timings.fajr);
  return { label: "الفجر", time: timings.fajr, inMinutes: 24 * 60 - minutesNow + fajr };
}

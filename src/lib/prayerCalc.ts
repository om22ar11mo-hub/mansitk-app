/**
 * حساب مواقيت الصلاة محليًا على الجهاز (طريقة الهيئة المصرية العامة للمساحة: الفجر 19.5°، العشاء 17.5°، العصر ظل 1).
 * الهدف: المنبه يضرب من غير ما يعتمد على النت. لو النت موجود، مواقيت الـAPI هي اللي بتتعرض.
 */
const DEG = Math.PI / 180;
const sin = (d: number) => Math.sin(d * DEG);
const cos = (d: number) => Math.cos(d * DEG);
const tan = (d: number) => Math.tan(d * DEG);
const arcsin = (x: number) => Math.asin(x) / DEG;
const arccos = (x: number) => Math.acos(x) / DEG;
const arctan2 = (y: number, x: number) => Math.atan2(y, x) / DEG;
const arccot = (x: number) => Math.atan(1 / x) / DEG;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (a: number) => ((a % 24) + 24) % 24;

function julian(year: number, month: number, day: number) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = fixHour(arctan2(cos(e) * sin(L), cos(L)) / 15);
  const eqt = q / 15 - RA;
  const decl = arcsin(sin(e) * sin(L));
  return { decl, eqt };
}

function hourAngle(angle: number, lat: number, decl: number) {
  const c = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
  if (c > 1 || c < -1) return NaN;
  return arccos(c) / 15;
}

const pad = (n: number) => String(n).padStart(2, "0");

function toHHMM(hours: number) {
  if (!isFinite(hours)) return "--:--";
  let total = Math.round(hours * 60);
  total = ((total % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

export type LocalTimings = { fajr: string; sunrise: string; dhuhr: string; asr: string; maghrib: string; isha: string };

/** مواقيت يوم معيّن لموقع معيّن — كلها بتوقيت الجهاز. */
export function localTimings(lat: number, lng: number, date = new Date()): LocalTimings {
  const jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { decl, eqt } = sunPosition(jd);
  const tz = -date.getTimezoneOffset() / 60;
  const dhuhr = 12 + tz - lng / 15 - eqt;

  const sunrise = dhuhr - hourAngle(0.833, lat, decl);
  const sunset = dhuhr + hourAngle(0.833, lat, decl);
  const fajr = dhuhr - hourAngle(19.5, lat, decl);
  const isha = dhuhr + hourAngle(17.5, lat, decl);
  const asrAngle = -arccot(1 + tan(Math.abs(lat - decl)));
  const asr = dhuhr + hourAngle(asrAngle, lat, decl);

  return {
    fajr: toHHMM(fajr),
    sunrise: toHHMM(sunrise),
    dhuhr: toHHMM(dhuhr),
    asr: toHHMM(asr),
    maghrib: toHHMM(sunset),
    isha: toHHMM(isha),
  };
}

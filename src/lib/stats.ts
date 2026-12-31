import * as FileSystem from "expo-file-system/legacy";

// إحصاءات المذاكرة بتتخزن على الجهاز: دقايق كل يوم وهدف الطالب.
// مش محتاجة نت، وبتفضل بعد قفل التطبيق.
const FILE = `${FileSystem.documentDirectory}stats.json`;

export type Session = { at: number; minutes: number };
export type Stats = { goalMinutes: number; sessions: Session[] };

const EMPTY: Stats = { goalMinutes: 60, sessions: [] };

export async function loadStats(): Promise<Stats> {
  try {
    const info = await FileSystem.getInfoAsync(FILE);
    if (!info.exists) return { ...EMPTY };
    const raw = await FileSystem.readAsStringAsync(FILE);
    const parsed = JSON.parse(raw);
    return {
      goalMinutes: typeof parsed?.goalMinutes === "number" ? parsed.goalMinutes : EMPTY.goalMinutes,
      sessions: Array.isArray(parsed?.sessions) ? parsed.sessions : [],
    };
  } catch {
    return { ...EMPTY };
  }
}

async function save(stats: Stats) {
  // بنحتفظ بآخر ٦٠ يوم بس عشان الملف مايكبرش
  const cutoff = Date.now() - 60 * 24 * 60 * 60 * 1000;
  const trimmed: Stats = { ...stats, sessions: stats.sessions.filter((s) => s.at >= cutoff) };
  await FileSystem.writeAsStringAsync(FILE, JSON.stringify(trimmed));
  return trimmed;
}

export async function addSession(minutes: number): Promise<Stats> {
  if (minutes < 0.5) return loadStats();
  const stats = await loadStats();
  stats.sessions.push({ at: Date.now(), minutes: Math.round(minutes * 10) / 10 });
  return save(stats);
}

export async function setGoal(minutes: number): Promise<Stats> {
  const stats = await loadStats();
  stats.goalMinutes = minutes;
  return save(stats);
}

function dayKey(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function minutesToday(stats: Stats): number {
  const today = dayKey(Date.now());
  return stats.sessions.filter((s) => dayKey(s.at) === today).reduce((sum, s) => sum + s.minutes, 0);
}

/** أيام ورا بعض فيها مذاكرة، لحد النهارده. */
export function streak(stats: Stats): number {
  const days = new Set(stats.sessions.map((s) => dayKey(s.at)));
  let count = 0;
  const cursor = new Date();
  for (let i = 0; i < 400; i++) {
    if (!days.has(dayKey(cursor.getTime()))) {
      // النهارده لسه ممكن يذاكر، فمش بنكسر السلسلة لو النهارده فاضي
      if (i === 0) {
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }
      break;
    }
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/** آخر ٧ أيام: دقايق كل يوم، من الأقدم للأحدث. */
export function lastSevenDays(stats: Stats): { label: string; minutes: number }[] {
  const labels = ["أحد", "اثن", "ثلا", "أرب", "خمي", "جمع", "سبت"];
  const out: { label: string; minutes: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d.getTime());
    const minutes = stats.sessions.filter((s) => dayKey(s.at) === key).reduce((sum, s) => sum + s.minutes, 0);
    out.push({ label: labels[d.getDay()], minutes });
  }
  return out;
}

export function totalHours(stats: Stats): number {
  return Math.round(stats.sessions.reduce((sum, s) => sum + s.minutes, 0) / 6) / 10;
}

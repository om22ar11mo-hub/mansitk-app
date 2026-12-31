import * as FileSystem from "expo-file-system/legacy";

// مزاج الطالب اليومي — بيتخزن على الجهاز، وبيستخدمه في كارت «يومك».
const FILE = `${FileSystem.documentDirectory}mood.json`;

export type MoodEntry = { date: string; value: number };

function key(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export async function readMoods(): Promise<MoodEntry[]> {
  try {
    const info = await FileSystem.getInfoAsync(FILE);
    if (!info.exists) return [];
    const parsed = JSON.parse(await FileSystem.readAsStringAsync(FILE));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function setTodayMood(value: number): Promise<MoodEntry[]> {
  const rows = (await readMoods()).filter((r) => r.date !== key());
  rows.push({ date: key(), value });
  const trimmed = rows.slice(-90);
  await FileSystem.writeAsStringAsync(FILE, JSON.stringify(trimmed));
  return trimmed;
}

export async function todayMood(): Promise<number | null> {
  const rows = await readMoods();
  return rows.find((r) => r.date === key())?.value ?? null;
}

export const MOODS = [
  { value: 1, face: "😞", label: "يوم صعب" },
  { value: 2, face: "😕", label: "مش أحسن حاجة" },
  { value: 3, face: "😐", label: "عادي" },
  { value: 4, face: "🙂", label: "كويس" },
  { value: 5, face: "😄", label: "يوم جميل" },
];

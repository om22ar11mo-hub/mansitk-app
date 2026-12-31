import * as SecureStore from "expo-secure-store";

// موعد الامتحان — بيتحفظ على الجهاز، وبيتحسب منه عدّاد الرحلة.
const KEY = "mansitk_exam_date";

export async function getExamDate(): Promise<Date | null> {
  const raw = await SecureStore.getItemAsync(KEY);
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function setExamDate(date: Date | null) {
  if (!date) {
    await SecureStore.deleteItemAsync(KEY);
    return;
  }
  await SecureStore.setItemAsync(KEY, date.toISOString());
}

/** الأيام المتبقية — بيحسب باليوم مش بالساعة. */
export function daysLeft(date: Date): number {
  const today = new Date();
  const a = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const b = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((b - a) / 86400000);
}

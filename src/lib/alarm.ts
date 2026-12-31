import { NativeModules, Platform } from "react-native";

type AlarmNative = {
  schedule: (atMillis: number, label: string) => Promise<boolean>;
  cancel: () => Promise<boolean>;
  next: () => Promise<number>;
};

const native: AlarmNative | undefined = Platform.OS === "android" ? NativeModules.MansitkAlarm : undefined;

/** منبه المسألة: بيشتغل بكود أندرويد أصلي (شاشة كاملة فوق القفل). */
export function alarmAvailable(): boolean {
  return !!native;
}

export async function scheduleAlarm(at: Date, label = "منبه المسألة"): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.schedule(at.getTime(), label);
  } catch {
    return false;
  }
}

export async function cancelAlarm(): Promise<void> {
  if (!native) return;
  try {
    await native.cancel();
  } catch {}
}

export async function nextAlarmAt(): Promise<number> {
  if (!native) return 0;
  try {
    return await native.next();
  } catch {
    return 0;
  }
}

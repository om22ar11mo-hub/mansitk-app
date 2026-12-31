import { NativeModules, Platform } from "react-native";

type AlarmNative = {
  scheduleAt: (id: string, atMillis: number, label: string) => Promise<boolean>;
  scheduleDaily: (id: string, hour: number, minute: number, label: string) => Promise<boolean>;
  cancel: (id: string) => Promise<boolean>;
  cancelAll: () => Promise<boolean>;
  next: (id: string) => Promise<number>;
  playAlarm: (seconds: number) => Promise<boolean>;
  stopAlarm: () => Promise<boolean>;
};

const native: AlarmNative | undefined = Platform.OS === "android" ? (NativeModules.MansitkAlarm as AlarmNative) : undefined;

/** منبه المسألة: كود أندرويد أصلي — شاشة كاملة فوق القفل بترن لحد ما تتحل ٣ مسائل. */
export function alarmAvailable(): boolean {
  return !!native;
}

/** منبه لوقت محدد (مرة واحدة). */
export async function scheduleAlarmAt(id: string, at: Date, label = "منبه المسألة"): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.scheduleAt(id, at.getTime(), label);
  } catch {
    return false;
  }
}

/** منبه كل يوم على الساعة والدقيقة دي (منبه الصلاة). */
export async function scheduleAlarmDaily(id: string, hour: number, minute: number, label: string): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.scheduleDaily(id, hour, minute, label);
  } catch {
    return false;
  }
}

export async function cancelAlarm(id: string): Promise<void> {
  if (!native) return;
  try {
    await native.cancel(id);
  } catch {}
}

export async function cancelAllAlarms(): Promise<void> {
  if (!native) return;
  try {
    await native.cancelAll();
  } catch {}
}

export async function nextAlarmAt(id: string): Promise<number> {
  if (!native) return 0;
  try {
    return await native.next(id);
  } catch {
    return 0;
  }
}

/** تجربة صوت المنبه الحقيقي (نفس النغمة اللي هترن في المنبه) لمدة ثواني محددة. */
export async function playAlarmPreview(seconds = 4): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.playAlarm(seconds);
  } catch {
    return false;
  }
}

export async function stopAlarmPreview(): Promise<void> {
  if (!native) return;
  try {
    await native.stopAlarm();
  } catch {}
}

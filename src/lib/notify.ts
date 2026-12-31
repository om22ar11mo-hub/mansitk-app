import * as Notifications from "expo-notifications";

// إشعارات حقيقية على الجهاز: بتوصل حتى لو الشاشة مقفولة أو التطبيق في الخلفية.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** إشعار بعد عدد ثواني معيّن — بيتبعت حتى لو التطبيق اتقفل. */
export async function scheduleInSeconds(seconds: number, title: string, body: string): Promise<string | null> {
  if (!(await ensurePermission())) return null;
  try {
    return await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round(seconds)),
      },
    });
  } catch {
    return null;
  }
}

export async function cancel(id: string | null) {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // الإشعار ممكن يكون اتبعت خلاص — مفيش حاجة نعملها
  }
}

/** إشعار تجريبي عشان الطالب يتأكد إن الإشعارات شغالة على تليفونه. */
export async function sendTest(): Promise<boolean> {
  const id = await scheduleInSeconds(5, "منصتك", "لو شفت الإشعار ده، يبقى الإشعارات شغالة عندك ✓");
  return Boolean(id);
}

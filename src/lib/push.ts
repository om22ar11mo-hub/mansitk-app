import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { supabase } from "./supabase";
import { API_BASE } from "../config";

/**
 * تسجيل توكن FCM عند الـWorker. التوكن ده بتاع الجهاز نفسه (مش Expo)،
 * فالـWorker بيبعت بيه على FCM HTTP v1 مباشرة.
 * لو التسجيل فشل لأي سبب، بترجع false من غير ما تعطّل التطبيق.
 */
async function save(token: string): Promise<boolean> {
  try {
    const { data } = await supabase.auth.getSession();
    const jwt = data.session?.access_token;
    if (!jwt) return false;
    const res = await fetch(`${API_BASE}/api/push/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` },
      body: JSON.stringify({ token, platform: Platform.OS }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function registerPush(): Promise<boolean> {
  try {
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) {
      const asked = await Notifications.requestPermissionsAsync();
      if (!asked.granted) return false;
    }
    const device = await Notifications.getDevicePushTokenAsync();
    const token = String(device?.data ?? "");
    if (!token) return false;
    return await save(token);
  } catch {
    return false;
  }
}

/** جوجل بتبدّل التوكن أحيانًا، بنسجّل الجديد أول ما يوصل. */
export function watchPushToken(): void {
  try {
    Notifications.addPushTokenListener((t) => {
      void save(String(t?.data ?? ""));
    });
  } catch {
    // listener مش متاح على النسخة دي — التسجيل عند الفتح كفاية
  }
}

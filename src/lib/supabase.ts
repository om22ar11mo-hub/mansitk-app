import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { SUPABASE_KEY, SUPABASE_URL } from "../config";

// الجلسة بتتحفظ في التخزين المشفّر بتاع الجهاز، مش في ذاكرة التطبيق،
// عشان الطالب يفضل مسجّل دخول بعد ما يقفل التطبيق.
/**
 * SecureStore على أندرويد بيرفض القيم الكبيرة (حد ~٢ كيلوبايت للعنصر)،
 * وجلسة Supabase أطول من كده، فكانت الكتابة بتفشل في السكات — ومعناها
 * إن الطالب يلاقي شاشة الدخول كل مرة. بنقسّم القيمة لأجزاء صغيرة ونجمّعها.
 */
const CHUNK = 1500;
const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const head = await SecureStore.getItemAsync(`${key}__n`);
    if (head == null) return SecureStore.getItemAsync(key);
    const n = Number(head) || 0;
    const parts: string[] = [];
    for (let i = 0; i < n; i++) {
      const part = await SecureStore.getItemAsync(`${key}__${i}`);
      if (part == null) return null;
      parts.push(part);
    }
    return parts.join("");
  },
  async setItem(key: string, value: string): Promise<void> {
    try {
      if (value.length <= CHUNK) {
        await SecureStore.deleteItemAsync(`${key}__n`);
        await SecureStore.setItemAsync(key, value);
        return;
      }
      const n = Math.ceil(value.length / CHUNK);
      for (let i = 0; i < n; i++) {
        await SecureStore.setItemAsync(`${key}__${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
      }
      await SecureStore.setItemAsync(`${key}__n`, String(n));
      await SecureStore.deleteItemAsync(key);
    } catch {
      // لو التخزين المشفّر رفض، بنكمّل من غير ما نكسر التطبيق
    }
  },
  async removeItem(key: string): Promise<void> {
    const head = await SecureStore.getItemAsync(`${key}__n`);
    const n = Number(head) || 0;
    for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${key}__${i}`);
    await SecureStore.deleteItemAsync(`${key}__n`);
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: secureStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

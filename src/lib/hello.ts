import * as Application from "expo-application";
import * as SecureStore from "expo-secure-store";
import { API_BASE } from "../config";

/**
 * عدّاد التركيب: التطبيق بيبلّغ المنصة مرة واحدة لكل جهاز أول ما يفتح.
 * النداء fire-and-forget — مش بيستنى ولا بيمنع فتح التطبيق، ولو النت واقع بيتجاهل.
 */
const KEY_DEVICE = "mansitk_device_id";
const KEY_SENT = "mansitk_hello_sent";        // اتبعت من غير رقم
const KEY_SENT_PHONE = "mansitk_hello_phone"; // اتبعت بالرقم

async function deviceId(): Promise<string> {
  // ANDROID_ID ثابت للجهاز + التطبيق
  try {
    const id = Application.getAndroidId?.();
    if (id) return String(id);
  } catch {}
  try {
    const saved = await SecureStore.getItemAsync(KEY_DEVICE);
    if (saved) return saved;
    const fresh = `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    await SecureStore.setItemAsync(KEY_DEVICE, fresh);
    return fresh;
  } catch {
    return "unknown-device";
  }
}

export async function sendHello(phone?: string | null): Promise<void> {
  try {
    const digits = (phone ?? "").replace(/\D/g, "");
    const hasPhone = digits.length >= 10;

    const sentPlain = await SecureStore.getItemAsync(KEY_SENT);
    const sentWithPhone = await SecureStore.getItemAsync(KEY_SENT_PHONE);
    // اتبعت بالرقم خلاص؟ مفيش داعي تاني. اتبعت من غير رقم والرقم بقى متاح؟ نبعت مرة أخيرة بالرقم.
    if (sentWithPhone) return;
    if (sentPlain && !hasPhone) return;

    const id = await deviceId();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(`${API_BASE}/api/app/hello`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(hasPhone ? { device_id: id, phone: digits } : { device_id: id }),
        signal: controller.signal,
      });
      if (res.ok) {
        await SecureStore.setItemAsync(hasPhone ? KEY_SENT_PHONE : KEY_SENT, "1");
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // أي فشل (نت، سيرفر، timeout) بيتجاهل — العداد مش أهم من إن التطبيق يفتح
  }
}

import { API_BASE } from "../config";
import { supabase } from "./supabase";

export type ChatTurn = { role: "user" | "assistant"; content: string };

/**
 * أبو العريف — نفس مساعد المنصة، بمفاتيح السيرفر.
 * بنستخدم format=json عشان React Native مفيهاش قراءة stream في fetch،
 * فالرد بييجي كامل مرة واحدة.
 */
export async function askAssistant(messages: ChatTurn[], mode = "assistant"): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("لازم تسجّل دخولك الأول");

  const res = await fetch(`${API_BASE}/api/app/ai?format=json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ messages, mode }),
  });

  if (res.status === 401) throw new Error("انتهت الجلسة — سجّل دخول تاني");
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text?.slice(0, 120) || `تعذّر الرد (${res.status})`);
  }
  const json = await res.json();
  return String(json?.reply ?? "").trim();
}

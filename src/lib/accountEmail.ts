import { API_BASE } from "../config";
import { supabase } from "./supabase";

/**
 * إيميل الحساب (للاستعادة) — العقد اللي على السيرفر:
 *   GET    /api/app/account/email            -> { email: string|null, verified: boolean }
 *   POST   /api/app/account/email/start      { email }
 *   POST   /api/app/account/email/confirm    { email, code }
 *   DELETE /api/app/account/email
 * كل الطلبات محتاجة Authorization: Bearer <access_token>.
 */
export type AccountEmailApi = {
  get(): Promise<{ email: string | null; verified: boolean }>;
  start(email: string): Promise<void>;
  confirm(email: string, code: string): Promise<void>;
  remove(): Promise<void>;
};

export class AccountEmailError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

const MESSAGES: Record<string, string> = {
  email_taken: "الإيميل ده مستخدم في حساب تاني.",
  bad_email: "الإيميل مش مكتوب صح.",
  rate_limited: "بعتنالك كود قريب — استنى ٦٠ ثانية وجرّب تاني.",
  email_unavailable: "إرسال الإيميل مش متاح دلوقتي، جرّب بعد شوية.",
  bad_code: "الكود غلط. راجع الأرقام وجرّب تاني.",
  expired_code: "الكود خلص وقته (١٠ دقايق). ابعت كود جديد.",
  unauthorized: "الجلسة خلصت — سجّل دخول تاني.",
  network: "مفيش نت — جرّب تاني.",
};

async function call(path: string, init?: { method?: string; body?: unknown }) {
  let token: string | null = null;
  try {
    const { data } = await supabase.auth.getSession();
    token = data.session?.access_token ?? null;
  } catch {
    token = null;
  }
  if (!token) throw new AccountEmailError("unauthorized", MESSAGES.unauthorized);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: init?.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new AccountEmailError("network", MESSAGES.network);
  }

  const json: any = await res.json().catch(() => ({}));
  if (res.status === 401) throw new AccountEmailError("unauthorized", MESSAGES.unauthorized);
  if (!res.ok) {
    const code = String(json?.error ?? "network");
    throw new AccountEmailError(code, MESSAGES[code] ?? "حصلت مشكلة، جرّب تاني.");
  }
  return json;
}

export const accountEmailApi: AccountEmailApi = {
  get: async () => {
    const json = await call("/api/app/account/email");
    return { email: json?.email ?? null, verified: Boolean(json?.verified) };
  },
  start: async (email: string) => {
    await call("/api/app/account/email/start", { method: "POST", body: { email } });
  },
  confirm: async (email: string, code: string) => {
    await call("/api/app/account/email/confirm", { method: "POST", body: { email, code } });
  },
  remove: async () => {
    await call("/api/app/account/email", { method: "DELETE" });
  },
};

export function emailErrorText(e: unknown): string {
  if (e instanceof AccountEmailError) return e.message;
  return "حصلت مشكلة، جرّب تاني.";
}

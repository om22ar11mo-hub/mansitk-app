import { API_BASE } from "../config";
import { supabase } from "./supabase";

export type ChatRoom = { key: string | null; name: string; realtime: string; count: number; lastAt: string | null };
export type ChatChannels = { general: ChatRoom | null; channels: ChatRoom[] };

const EMPTY: ChatChannels = { general: null, channels: [] };

async function token(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/**
 * بننادي السيرفر بتوكن الطالب. لو التوكن قديم/منتهي السيرفر بيرجّع 401،
 * فبنعمل تحديث للجلسة ونحاول تاني مرة واحدة — قبل كده كان بيرجع فاضي في السكات.
 */
export async function authFetch(path: string, init?: RequestInit): Promise<Response | null> {
  let t = await token();
  if (!t) return null;
  let res = await fetch(`${API_BASE}${path}`, { ...init, headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${t}` } });
  if (res.status === 401) {
    const { data } = await supabase.auth.refreshSession();
    t = data.session?.access_token ?? null;
    if (!t) return res;
    res = await fetch(`${API_BASE}${path}`, { ...init, headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${t}` } });
  }
  return res;
}

/** غرف الدردشة من السيرفر: العامة + غرفة لكل مادة. */
export async function fetchChannels(): Promise<ChatChannels> {
  try {
    const res = await authFetch("/api/app/chat/channels");
    if (!res || !res.ok) return EMPTY;
    const body = await res.json();
    const map = (r: any): ChatRoom => ({
      key: r?.key ?? null,
      name: String(r?.name ?? r?.key ?? "غرفة"),
      realtime: String(r?.realtime ?? ""),
      count: Number(r?.count ?? 0),
      lastAt: r?.last_at ?? null,
    });
    return {
      general: body?.general ? map(body.general) : null,
      channels: Array.isArray(body?.channels) ? body.channels.map(map) : [],
    };
  } catch {
    return EMPTY;
  }
}

export type ChatMessage = { id: string; user_id: string; name: string; text: string; subject: string | null; created_at: string };

export async function fetchMessages(subject: string | null, limit = 50): Promise<ChatMessage[]> {
  try {
    const q = subject ? `?subject=${encodeURIComponent(subject)}&limit=${limit}` : `?limit=${limit}`;
    const res = await authFetch(`/api/app/chat/messages${q}`);
    if (!res || !res.ok) return [];
    const body = await res.json();
    return Array.isArray(body?.messages) ? body.messages : [];
  } catch {
    return [];
  }
}

export async function sendMessage(subject: string | null, text: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const t = await token();
    if (!t) return { ok: false, error: "unauthorized" };
    const res = await fetch(`${API_BASE}/api/app/chat/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` },
      body: JSON.stringify({ subject, text }),
    });
    if (res.ok) return { ok: true };
    const body = await res.json().catch(() => ({}));
    return { ok: false, error: body?.error ?? `http_${res.status}` };
  } catch {
    return { ok: false, error: "network" };
  }
}

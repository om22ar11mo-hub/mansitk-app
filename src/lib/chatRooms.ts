import { API_BASE } from "../config";
import { supabase } from "./supabase";

export type ChatRoom = { key: string | null; name: string; realtime: string; count: number; lastAt: string | null };
export type ChatChannels = { general: ChatRoom | null; channels: ChatRoom[] };

const EMPTY: ChatChannels = { general: null, channels: [] };

async function token(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/** غرف الدردشة من السيرفر: العامة + غرفة لكل مادة. */
export async function fetchChannels(): Promise<ChatChannels> {
  try {
    const t = await token();
    if (!t) return EMPTY;
    const res = await fetch(`${API_BASE}/api/app/chat/channels`, { headers: { Authorization: `Bearer ${t}` } });
    if (!res.ok) return EMPTY;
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
    const t = await token();
    if (!t) return [];
    const q = subject ? `?subject=${encodeURIComponent(subject)}&limit=${limit}` : `?limit=${limit}`;
    const res = await fetch(`${API_BASE}/api/app/chat/messages${q}`, { headers: { Authorization: `Bearer ${t}` } });
    if (!res.ok) return [];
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

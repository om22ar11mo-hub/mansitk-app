import { supabase } from "./supabase";

export type ChatRoom = { id: string; name: string; subject?: string | null };

/**
 * غرف المواد بتيجي من السيرفر. لحد ما الجدول يتضاف، بترجّع قايمة فاضية
 * والقايمة بتعرض الغرفتين الأساسيتين بس — مفيش صفوف وهمية.
 */
export async function fetchRooms(): Promise<ChatRoom[]> {
  for (const table of ["chat_channels", "chat_rooms"]) {
    try {
      const { data, error } = await supabase.from(table).select("*").limit(50);
      if (error) continue;
      const rows = (data ?? []) as any[];
      if (rows.length) {
        return rows.map((r) => ({
          id: String(r.id ?? r.slug ?? r.name),
          name: String(r.name ?? r.subject ?? "غرفة"),
          subject: r.subject ?? r.name ?? null,
        }));
      }
    } catch {}
  }
  return [];
}

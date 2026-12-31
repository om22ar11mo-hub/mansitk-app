import { supabase } from "./supabase";

export type Announcement = {
  id: string;
  title: string | null;
  content: string;
  type: string | null;
  pinned: boolean | null;
  created_at: string;
};

/** إعلانات المنصة — نفس الجدول اللي الموقع بيقرا منه. */
export async function fetchAnnouncements(limit = 5): Promise<Announcement[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select("id,title,content,type,pinned,created_at")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return ((data as Announcement[]) ?? []).filter((a) => a.content?.trim());
}

import { supabase } from "./supabase";

/**
 * ملف المراجعة — في جدول `materials` مربوط بالفيديو:
 * video_id → external_file_url (روابط Google Drive عند المنصة).
 * file_url فاضي في كل الصفوف، فبنقرا external_file_url.
 */
export async function reviewFileUrl(videoId: string): Promise<string | null> {
  if (!videoId) return null;
  try {
    const { data, error } = await supabase
      .from("materials")
      .select("external_file_url,file_url")
      .eq("video_id", videoId)
      .limit(1);
    if (error || !Array.isArray(data) || !data.length) return null;
    const row: any = data[0];
    const url = String(row.external_file_url ?? row.file_url ?? "").trim();
    return url || null;
  } catch {
    return null;
  }
}

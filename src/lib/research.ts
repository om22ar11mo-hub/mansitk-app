import { API_BASE } from "../config";
import { supabase } from "./supabase";

export type ResearchPaper = {
  title: string;
  subject: string | null;
  grade: string | null;
  pages: number | null;
  note: string | null;
  url: string;
  file: string;
  slug: string;
};

export async function fetchResearch(): Promise<ResearchPaper[]> {
  const res = await fetch(`${API_BASE}/api/app/research`);
  if (!res.ok) throw new Error(`تعذّر تحميل الأبحاث (${res.status})`);
  const json = await res.json();
  return Array.isArray(json?.items) ? json.items : [];
}

/** تذكرة تنزيل للبحث — نفس آلية الكتب. */
export async function researchDownloadUrl(paper: ResearchPaper): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("لازم تسجّل دخولك الأول");

  const res = await fetch(`${API_BASE}/api/app/book-file-ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ slug: paper.slug }),
  });
  if (!res.ok) throw new Error(`تعذّر تجهيز الملف (${res.status})`);
  const ticket = await res.json();
  const q = `t=${encodeURIComponent(ticket.t)}&exp=${encodeURIComponent(String(ticket.exp))}`;
  return `${API_BASE}/api/book-file/${paper.slug}?${q}&dl=1`;
}

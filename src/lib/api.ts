import { API_BASE } from "../config";
import { supabase } from "./supabase";

export type Book = {
  title: string;
  subject: string;
  grade: string | null;
  section: string | null;
  term: string | null;
  material_type: string;
  pages: number | null;
  url: string;
  file_url: string;
  slug: string;
};

export class TicketEndpointMissing extends Error {
  constructor() {
    super("TICKET_ENDPOINT_MISSING");
  }
}

function slugFromFileUrl(fileUrl: string): string {
  return fileUrl.split("/").filter(Boolean).pop() ?? "";
}

/**
 * قايمة المكتبة. الأول من endpoint المنصة، ولو فشل (شبكة/سيرفر) بنقرا نفس
 * الجدول من Supabase مباشرة بنفس المفتاح العام اللي الموقع بيستخدمه — عشان
 * المكتبة متفضلش فاضية بسبب راوت واحد.
 */
export async function fetchBooks(): Promise<Book[]> {
  try {
    const res = await fetch(`${API_BASE}/api/books-list`);
    if (res.ok) {
      const json = await res.json();
      const books: Book[] = Array.isArray(json?.books) ? json.books : [];
      if (books.length) return books.map((b) => ({ ...b, slug: b.slug || slugFromFileUrl(b.file_url) }));
    }
  } catch {
    // بنكمّل على Supabase
  }
  return fetchBooksFromSupabase();
}

async function fetchBooksFromSupabase(): Promise<Book[]> {
  const { data, error } = await supabase
    .from("books")
    .select("title,subject,grade,section,term,material_type,pages,file_url,slug")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error("محتاج نت عشان تحمّل المكتبة");
  const rows = (data ?? []) as any[];
  if (!rows.length) throw new Error("محتاج نت عشان تحمّل المكتبة");
  return rows.map((b) => ({
    title: String(b.title ?? ""),
    subject: String(b.subject ?? ""),
    grade: b.grade ?? null,
    section: b.section ?? null,
    term: b.term ?? null,
    material_type: String(b.material_type ?? "كتاب"),
    pages: b.pages ?? null,
    url: `${API_BASE}/b/${b.slug ?? slugFromFileUrl(String(b.file_url ?? ""))}`,
    file_url: String(b.file_url ?? ""),
    slug: String(b.slug || slugFromFileUrl(String(b.file_url ?? ""))),
  }));
}

/**
 * رابط تنزيل مؤقت للكتاب. المنصة بترفض أي ملف من غير تذكرة موقّعة
 * صلاحيتها ١٠ دقايق، فبنجيبها بتوكن الطالب.
 */
export async function getBookDownloadUrl(book: Book): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("لازم تسجّل دخولك الأول");

  // مهلة ١٥ ثانية: بدل ما الطلب يعلّق للأبد، بنقول للطالب إنه فشل ويجرّب تاني
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/app/book-file-ticket`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ slug: book.slug }),
      signal: ctrl.signal,
    });
  } catch {
    throw new Error("السيرفر مش بيرد — جرّب تاني");
  } finally {
    clearTimeout(timer);
  }

  // لسه الـendpoint مش متعمل على الـWorker — بنقولها صريحة بدل ما نفشل بصمت.
  if (res.status === 404) throw new TicketEndpointMissing();
  if (!res.ok) throw new Error(`تعذّر تجهيز الملف (${res.status})`);

  const ticket = await res.json();
  const q = `t=${encodeURIComponent(ticket.t)}&exp=${encodeURIComponent(String(ticket.exp))}`;
  return `${API_BASE}/api/book-file/${book.slug}?${q}&dl=1`;
}

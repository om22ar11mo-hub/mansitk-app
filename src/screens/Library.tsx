import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { Book, TicketEndpointMissing, fetchBooks, getBookDownloadUrl } from "../lib/api";
import { DownloadedBook, downloadBook, listDownloads } from "../lib/downloads";
import { ResearchPaper, fetchResearch, researchDownloadUrl } from "../lib/research";
import { cacheRead, cacheWrite } from "../lib/offline";
import { fetchAnnouncements } from "../lib/announcements";
import type { NoticeData } from "../parity";
import LibraryView, { LibBook, LibraryData } from "./LibraryView";
import LibraryNew from "./LibraryNew";
import { alertDialog } from "../ui/dialog";

const GRADES = ["الصف الأول الثانوي", "الصف الثاني الثانوي", "الصف الثالث الثانوي"];
const TRACKS = ["كل المسارات", "مسار الهندسة وعلوم الحاسب", "مسار العلوم الطبيعية", "مسار الأعمال"];
const TERMS = ["كل الترمات", "الترم الأول", "الترم الثاني"];
const TYPES = ["كل الملفات", "كتاب", "مراجعة", "ملخص", "تقييمات أسبوعية", "تقييمات الوزارة", "ملفات امتحانية"];

type Item = { book?: Book; paper?: ResearchPaper; slug: string; title: string };

export default function Library({ onOpen, onOpenNotes, onOpenHadith }: { onOpen: (uri: string, title: string) => void; onOpenNotes?: () => void; onOpenHadith?: () => void }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [papers, setPapers] = useState<ResearchPaper[]>([]);
  const [filters, setFilters] = useState<string[]>(["الصف الثاني الثانوي", "البكالوريا", "كل المسارات", "كل الترمات", "كل الملفات"]);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, number>>({});

  const [notice, setNotice] = useState<NoticeData | null>(null);
  const [saved, setSaved] = useState<DownloadedBook[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /** تحميل المكتبة من المنصة — ٣ محاولات، وبعدها رسالة واضحة بدل صفر صامت. */
  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    let booksOut: Book[] = [];
    let papersOut: ResearchPaper[] = [];
    let lastError: unknown = null;

    for (let attempt = 0; attempt < 1; attempt++) {
      try {
        [booksOut, papersOut] = await Promise.all([
          fetchBooks(),
          fetchResearch().catch(() => [] as ResearchPaper[]),
        ]);
        lastError = null;
        if (booksOut.length) break;
      } catch (e) {
        lastError = e;
      }
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }

    if (booksOut.length) setBooks(booksOut);
    if (papersOut.length) setPapers(papersOut);
    if (booksOut.length || papersOut.length) {
      void cacheWrite("library", { books: booksOut, papers: papersOut });
      setError(null);
    } else {
      const raw = lastError instanceof Error ? lastError.message : "";
      const friendly = /fetch|network|timeout|aborted/i.test(raw) || !raw ? "محتاج نت عشان تحمّل المكتبة" : raw;
      setError(friendly);
    }

    setLoading(false);
    const grade = booksOut.find((x) => x.grade)?.grade;
    if (grade) setFilters((f) => [grade, f[1], f[2], f[3], f[4]]);
  }, []);

  useEffect(() => {
    void listDownloads().then((rows) => setSaved(rows)).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;

    // ١) كاش الجهاز يظهر فورًا (أوفلاين) — بس مش بيمسح بيانات النت لو وصلت قبله
    void (async () => {
      const cached = await cacheRead<{ books: Book[]; papers: ResearchPaper[] }>("library");
      if (!alive || !cached) return;
      const cachedBooks = cached.books ?? [];
      const cachedPapers = cached.papers ?? [];
      if (!cachedBooks.length && !cachedPapers.length) return;
      setBooks((prev) => (prev.length ? prev : cachedBooks));
      setPapers((prev) => (prev.length ? prev : cachedPapers));
    })();

    // ٢) الإعلان الحقيقي من المنصة (مفيش إعلان مزيف)
    void (async () => {
      const list = await fetchAnnouncements(1).catch(() => []);
      const a = list[0];
      if (!alive || !a) return;
      setNotice({
        variant: "announcement",
        tag: "إعلان مهم",
        time: "منصتك",
        title: a.title?.trim() || a.content.slice(0, 60),
      });
    })();

    // ٣) تحديث من المنصة
    void load();

    return () => {
      alive = false;
    };
  }, [load]);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => b.subject && set.add(b.subject));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ar"));
  }, [books]);

  const rows: LibBook[] = useMemo(() => {
    const fromBooks: LibBook[] = books.map((b) => ({
      id: b.slug,
      title: b.title,
      meta: [b.subject, b.grade, b.section].filter(Boolean).join(" · "),
      subject: b.subject || undefined,
      section: b.section || undefined,
      grade: b.grade || undefined,
      term: b.term || undefined,
    }));
    const fromPapers: LibBook[] = papers.map((p) => {
      // عنوان البحث جواه المادة والسؤال: «بحث بكالوريا — اللغة العربية: كيف ...؟»
      const raw = String(p.title ?? "");
      const SUBJECTS = ["اللغة العربية", "اللغة الإنجليزية", "اللغة الفرنسية", "فيزياء", "كيمياء", "أحياء", "رياضيات", "إحصاء", "تاريخ", "جغرافيا", "فلسفة", "علم النفس", "اجتماع"];
      const subject = SUBJECTS.find((x) => raw.includes(x)) ?? "";
      const kind = /استمارة/.test(raw) ? "استمارة مشروع" : "بحث بكالوريا";
      const q = raw.split(":").slice(1).join(":").trim() || raw;
      return {
        id: p.slug,
        title: q,
        meta: [subject, p.grade].filter(Boolean).join(" · "),
        badge: kind,
        subject: subject || "أبحاث",
        section: kind,
        grade: p.grade ?? undefined,
      };
    });
    return [...fromPapers, ...fromBooks];
  }, [books, papers]);

  const open = async (b: LibBook) => {
    const book = books.find((x) => x.slug === b.id);
    const paper = papers.find((x) => x.slug === b.id);
    setBusy(b.id);
    try {
      const url = book ? await getBookDownloadUrl(book) : paper ? await researchDownloadUrl(paper) : null;
      if (!url) throw new Error("الملف مش متاح");
      const entry = await downloadBook(
        book ?? ({ ...(paper as any), title: paper!.title, slug: paper!.slug } as any),
        url,
        (r) => setProgress((p) => ({ ...p, [b.id]: r })),
      );
      onOpen(entry.localUri, entry.title, b.id);
    } catch (e: any) {
      if (e instanceof TicketEndpointMissing) alertDialog("مش متاح", "المنصة مش بترجّع تذكرة تنزيل للملف ده دلوقتي.");
      else alertDialog("مش قادر أفتح الملف", e?.message ?? "حاول تاني.");
    } finally {
      setBusy(null);
      setProgress((p) => {
        const next = { ...p };
        delete next[b.id];
        return next;
      });
    }
  };

  const save = async (b: LibBook) => {
    const book = books.find((x) => x.slug === b.id);
    const paper = papers.find((x) => x.slug === b.id);
    setBusy(b.id);
    try {
      const url = book ? await getBookDownloadUrl(book) : paper ? await researchDownloadUrl(paper) : null;
      if (!url) throw new Error("الملف مش متاح");
      await downloadBook(
        book ?? ({ ...(paper as any), title: paper!.title, slug: paper!.slug } as any),
        url,
        (r) => setProgress((p) => ({ ...p, [b.id]: r })),
      );
      alertDialog("اتحفظ", "الملف بقى على جهازك ويفتح من غير نت.");
      void listDownloads().then((rows) => setSaved(rows)).catch(() => {});
    } catch (e: any) {
      if (e instanceof TicketEndpointMissing) alertDialog("مش متاح", "المنصة مش بترجّع تذكرة تنزيل للملف ده دلوقتي.");
      else alertDialog("التنزيل فشل", e?.message ?? "حاول تاني.");
    } finally {
      setBusy(null);
      setProgress((p) => {
        const next = { ...p };
        delete next[b.id];
        return next;
      });
    }
  };

  const data: LibraryData = {
    notice,
    loading,
    total: `${books.length + papers.length} كتاب وملف`,
    subjects,
    filters,
    books: rows,
  };

  return (
    <LibraryNew
      data={data}
      error={error}
      onRetry={() => void load()}
      onRead={(b) => void open(b)}
      saved={saved.map((b) => ({ id: b.slug, title: b.title, uri: b.localUri }))}
      onOpenSaved={(uri, title) => onOpen(uri, title)}
    />
  );

  return (
    <LibraryView
      data={data}
      onOpenNotes={onOpenNotes}
      onOpenHadith={onOpenHadith}
      onRead={open}
      onDownload={save}
      onSave={save}
      error={error}
      onRetry={() => void load()}
      busy={busy}
      progress={progress}
      onPickFilter={(i) =>
        setFilters((f) => {
          const next = [...f];
          const lists = [GRADES, ["البكالوريا", "الثانوية العامة"], TRACKS, TERMS, TYPES];
          const list = lists[i] ?? [];
          const at = list.indexOf(next[i]);
          next[i] = list[(at + 1) % list.length];
          return next;
        })
      }
    />
  );
}

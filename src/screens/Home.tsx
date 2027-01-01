import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import { supabase } from "../lib/supabase";
import { fetchAnnouncements } from "../lib/announcements";

import { listDownloads } from "../lib/downloads";
import { CITIES, formatTime, getTimings, nextPrayer, PRAYER_NAMES, readCache as readPrayerCache } from "../lib/prayer";
import { getAllProgress } from "../lib/progress";
import { refreshFajrAlarm } from "../lib/salahAlert";
import { loadStats, minutesToday, streak } from "../lib/stats";
import { cacheRead, cacheReadAge, cacheWrite } from "../lib/offline";
import HomeView, { HomeData } from "./HomeView";
import HomeNew, { HomeNewData } from "./HomeNew";
import { alertDialog } from "../ui/dialog";

const PLANT = require("../../assets/site/plant.png");

const DUA = {
  text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغيثُ أَصْلِحْ لِي شَأْنِي كُلُّهُ وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
  source: "حصن المسلم ٨٨",
  chips: ["خواتيم البقرة والإخلاص", "دعاء اليوم", "أذكار المساء"],
};

const SUBJECTS = ["الفيزياء", "الكيمياء", "الأحياء", "الرياضيات"];
const arNum = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

const EMPTY: HomeData = { notice: null, lastRead: null, daily: null, books: [], teachers: [], dua: DUA, subjects: SUBJECTS };

type Props = {
  onOpenBook: (uri: string, title: string) => void;
  onStartSession: () => void;
  onOpenLibrary: () => void;
  onOpenReviews: () => void;
  onOpenChat: () => void;
  onOpenStudy?: () => void;
  onOpenTools?: () => void;
  onOpenAssistant: () => void;
  onOpenSupport: () => void;
  onOpenAccount: () => void;
  onOpenNotes?: () => void;
  onOpenHadith?: () => void;
  onOpenQuran?: () => void;
};

/** الرئيسية — نفس أقسام المنصة بالترتيب، وأوفلاين أول: الكاش بيظهر قبل الشبكة. */
export default function Home(props: Props) {
  const [data, setData] = useState<HomeData>(EMPTY);
  // تقدّم القراءة المحفوظ على الجهاز — بيغذّي كارت «كمّل مذاكرتك»
  const [progress, setProgress] = useState<Record<string, { page: number; total: number; at: number }>>({});
  useEffect(() => {
    void getAllProgress().then(setProgress).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;

    // ١) اللي متخزّن على الجهاز يظهر فورًا
    void (async () => {
      const hit = await cacheReadAge<HomeData>("home");
      if (alive && hit) setData(hit.value);
    })();

    // ٢) بعدين نحدّث من المنصة. قايمة الكتب لوحدها ~٢٦٠ كيلو، فلو الكاش
    //    أقل من ٦ ساعات بنستغنى عنها وبنحدّث الإعلانات بس (أسرع بكتير على النت الضعيف).
    (async () => {
      const hit = await cacheReadAge<HomeData>("home");
      const fresh = !!hit && hit.ageMs < 6 * 60 * 60 * 1000;
      // الكتب: أول ٦ صفوف بس من نفس الجدول (~٠.٦ كيلو) بدل /api/books-list
      // اللي بترجّع ٦٣٠ كتاب (~٢٦٤ كيلو) عشان نعرض ٦ عناوين.
      const recentBooks: Promise<{ title: string; subject: string }[]> = (async () => {
        try {
          const { data } = await supabase.from("books").select("title,subject").order("created_at", { ascending: false }).limit(6);
          return ((data ?? []) as { title: string; subject: string }[]);
        } catch {
          return [];
        }
      })();

      const [anns, books, downloads] = await Promise.all([
        fetchAnnouncements(1).catch(() => []),
        fresh ? Promise.resolve([] as any[]) : recentBooks,
        listDownloads().catch(() => []),
      ]);

      let teachers: HomeData["teachers"] = [];
      try {
        const { data: rows } = await supabase.from("youtube_links").select("name, subject").limit(8);
        teachers = (rows ?? []).map((r: any) => ({
          name: String(r.name ?? ""),
          subject: String(r.subject ?? ""),
          initial: String(r.name ?? "?").replace("مستر", "").trim().slice(0, 1),
        }));
      } catch {}

      if (!alive) return;
      const a: any = anns[0];
      const first = downloads[0];
      const next: HomeData = {
        notice: a
          ? {
              variant: "announcement",
              tag: "إعلان مهم",
              time: "منصتك · دلوقتي",
              title: a.title ? `إعلان جديد: ${a.title}` : "إعلان جديد من الإدارة",
              subject: a.content ? String(a.content).slice(0, 70) : "",
            }
          : null,
        lastRead: first
          ? {
              title: first.title,
              slug: String((first as any).slug ?? ""),
              page: 1,
              pages: Number((first as any).pages ?? 0) || 1,
              subject: (first as any).subject ?? undefined,
              unit: (first as any).section ?? undefined,
              meta: [String((first as any).grade ?? ""), (first as any).pages ? `${arNum(Number((first as any).pages))} صفحة` : ""].filter(Boolean).join(" · "),
            }
          : null,
        notices: (anns ?? []).slice(0, 4).map((x: any) => ({
          title: String(x.title ?? x.content ?? "").slice(0, 60),
          meta: String(x.type ?? "إعلان"),
          at: String(x.created_at ?? ""),
        })),
        books: books.length ? books.slice(0, 6).map((b: any) => ({ title: b.title, subject: b.subject })) : (hit?.value.books ?? []),
        teachers: teachers.length ? teachers : (hit?.value.teachers ?? []),
        dua: DUA,
        subjects: SUBJECTS,
      };
      // دمج بدل استبدال: كده قراءة الكتب مش بتمسح مواقيت الصلاة اللي وصلت قبلها
      setData((prev) => ({ ...prev, ...next }));
      if (anns.length || books.length) void cacheWrite("home", next);
    })();

    return () => {
      alive = false;
    };
  }, []);

  // اسم الطالب من حسابه — التحية بتبقى باسمه مش باسم مستعار
  const [studentName, setStudentName] = useState("");
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const uid = auth?.user?.id;
        if (!uid) return;
        const { data } = await supabase.from("profiles").select("name").eq("id", uid).maybeSingle();
        const n = String((data as any)?.name ?? "").trim();
        if (alive && n) setStudentName(n);
      } catch {}
    })();
    return () => { alive = false; };
  }, []);

  // «يومي»: مواقيت الصلاة المحفوظة + إحصائيات المذاكرة — كله محلي
  useEffect(() => {
    let alive = true;
    void (async () => {
      const [cached, st] = await Promise.all([
        readPrayerCache().catch(() => null),
        loadStats().catch(() => null),
      ]);
      if (!alive) return;
      // لو مفيش كاش مواقيت على الجهاز، بنجيبها أول ما الرئيسية تفتح
      let timings = cached?.timings ?? null;
      if (!timings) {
        timings = await getTimings(cached?.cityId ?? CITIES[0].id).catch(() => null);
      }
      // «صحيني يا»: لو شغّال، بنثبّت منبه الفجر على معاد النهارده كل مرة نعرف المعاد
      if (timings) void refreshFajrAlarm(timings).catch(() => {});
      const p = timings ? nextPrayer(timings) : null;
      const times = timings
        ? PRAYER_NAMES.filter((x) => x.key !== "sunrise").map((x) => ({ label: x.label, time: formatTime(timings![x.key]) }))
        : [];
      setData((prev) => ({
        ...prev,
        daily: {
          prayer: p ? { label: p.label, time: formatTime(p.time), inMinutes: p.inMinutes } : null,
          times,
          minutesToday: st ? minutesToday(st) : 0,
          goalMinutes: st?.goalMinutes ?? 60,
          streakDays: st ? streak(st) : 0,
        },
      }));
    })();
    return () => {
      alive = false;
    };
  }, []);

  // التصميم المعتمد: بنحوّل نفس البيانات اللي كانت بتروح للشاشة القديمة
  const daily = data.daily;
  const nextP = daily?.prayer ?? null;
  const nextIdx = nextP ? (daily?.times ?? []).findIndex((t) => t.label === nextP.label) : -1;
  const today = new Date();
  const dateLine = today.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });
  const homeNewData: HomeNewData = {
    greeting: studentName ? `أهلاً يا ${studentName.split(/\s+/)[0]}` : "أهلاً بيك",
    dateLine,
    next: nextP ? { label: nextP.label, time: nextP.time, left: nextP.inMinutes ? `فاضل ${nextP.inMinutes} دقيقة` : "" } : null,
    times: (daily?.times ?? []).map((t, i) => ({ label: t.label, time: t.time, past: nextIdx >= 0 && i < nextIdx })),
    city: "القاهرة",
    updatedAt: "",
    resume: (() => {
      const lr = data.lastRead as any;
      if (!lr) return null;
      const saved = lr.slug ? progress[lr.slug] : undefined;
      const page = saved?.page ?? lr.page ?? 1;
      const pages = saved?.total || lr.pages || 0;
      return {
        subject: lr.subject ?? "مذاكرة",
        unit: lr.unit ?? "",
        title: lr.title,
        meta: lr.meta ?? "",
        pct: pages ? Math.max(0, Math.min(100, Math.round((page / pages) * 100))) : 0,
        page,
        pages,
      };
    })(),
    tip: data.dua?.text ? { title: "دعاء اليوم", text: data.dua.text } : null,
    news: (data.notices ?? []).length
      ? (data.notices ?? []).map((n) => {
          const d = n.at ? new Date(n.at) : today;
          const ok = !isNaN(d.getTime());
          return {
            day: String((ok ? d : today).getDate()),
            month: (ok ? d : today).toLocaleDateString("ar-EG", { month: "long" }),
            title: n.title,
            meta: n.meta,
          };
        })
      : data.notice
        ? [{ day: String(today.getDate()), month: today.toLocaleDateString("ar-EG", { month: "long" }), title: (data.notice as any).title ?? "", meta: (data.notice as any).tag ?? "" }]
        : [],
  };

  return (
    <HomeNew
      data={homeNewData}
      onOpenLibrary={props.onOpenLibrary}
      onOpenStudy={props.onOpenStudy}
      onOpenReviews={props.onOpenReviews}
      onOpenChat={props.onOpenChat}
      onOpenAssistant={props.onOpenAssistant}
      onOpenTimer={props.onStartSession}
      onOpenTools={props.onOpenTools}
      onOpenResearch={props.onOpenLibrary}
      onOpenExam={() => props.onOpenReviews()}
      onOpenSign={() => props.onOpenReviews()}
      onOpenAccount={props.onOpenAccount}
    />
  );
}

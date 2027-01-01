import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import { supabase } from "../lib/supabase";
import { fetchAnnouncements } from "../lib/announcements";

import { listDownloads } from "../lib/downloads";
import { CITIES, formatTime, getTimings, nextPrayer, PRAYER_NAMES, readCache as readPrayerCache } from "../lib/prayer";
import { refreshFajrAlarm } from "../lib/salahAlert";
import { loadStats, minutesToday, streak } from "../lib/stats";
import { cacheRead, cacheReadAge, cacheWrite } from "../lib/offline";
import HomeView, { HomeData } from "./HomeView";
import { alertDialog } from "../ui/dialog";

const PLANT = require("../../assets/site/plant.png");

const DUA = {
  text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغيثُ أَصْلِحْ لِي شَأْنِي كُلُّهُ وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
  source: "حصن المسلم ٨٨",
  chips: ["خواتيم البقرة والإخلاص", "دعاء اليوم", "أذكار المساء"],
};

const SUBJECTS = ["الفيزياء", "الكيمياء", "الأحياء", "الرياضيات"];

const EMPTY: HomeData = { notice: null, lastRead: null, daily: null, books: [], teachers: [], dua: DUA, subjects: SUBJECTS };

type Props = {
  onOpenBook: (uri: string, title: string) => void;
  onStartSession: () => void;
  onOpenLibrary: () => void;
  onOpenReviews: () => void;
  onOpenChat: () => void;
  onOpenStudy?: () => void;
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
        lastRead: first ? { title: first.title, page: 1, pages: Number((first as any).pages ?? 0) || 1 } : null,
        books: books.length ? books.slice(0, 6).map((b: any) => ({ title: b.title, subject: b.subject })) : (hit?.value.books ?? []),
        teachers: teachers.length ? teachers : (hit?.value.teachers ?? []),
        dua: DUA,
        subjects: SUBJECTS,
      };
      setData(next);
      if (anns.length || books.length) void cacheWrite("home", next);
    })();

    return () => {
      alive = false;
    };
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
      if (!timings) {
        // محاولة تانية قبل ما نستسلم — الشبكة بتفشل أحيانًا أول مرة بس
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

  return (
    <HomeView
      data={data}
      plant={PLANT}
      onOpenBook={() => props.onOpenLibrary()}
      onOpenLibrary={props.onOpenLibrary}
      onOpenAssistant={props.onOpenAssistant}
      onOpenTimer={props.onStartSession}
      onOpenTeachers={() => props.onOpenReviews()}
      onOpenNotes={props.onOpenNotes}
      onOpenHadith={props.onOpenHadith}
      onOpenQuran={props.onOpenQuran}
      onOpenSign={() => alertDialog("لغة الإشارة", "هتيجي في التحديث الجاي.")}
      onOpenPeer={props.onOpenChat}
      onOpenStudy={props.onOpenStudy}
      onOpenSubject={() => props.onOpenLibrary()}
      onAddSubject={() => props.onOpenLibrary()}
      onExplain={() => props.onOpenAssistant()}
      onCorrect={() => props.onOpenAssistant()}
      onQuiz={() => props.onOpenAssistant()}
    />
  );
}

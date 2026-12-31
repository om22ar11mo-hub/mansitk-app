import React, { useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, PanResponder, Pressable, ScrollView, Text, View } from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { F, T, shadowCard } from "../parity";
import { ScreenBackdrop } from "../chrome";
import { useTheme } from "../theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type DailyData = {
  prayer?: { label: string; time: string; inMinutes: number } | null;
  times?: { label: string; time: string }[];
  minutesToday?: number;
  goalMinutes?: number;
  streakDays?: number;
};

export type HomeData = {
  notice?: any;
  daily?: DailyData | null;
  lastRead?: { title: string; page: number; pages: number } | null;
  books: { title: string; subject: string }[];
  teachers: { name: string; subject: string; initial: string }[];
  dua: { text: string; source: string; chips: string[] };
  subjects: string[];
};

type Props = {
  data: HomeData;
  plant?: any;
  onOpenBook?: () => void;
  onOpenSearch?: () => void;
  onOpenLibrary?: () => void;
  onOpenAssistant?: () => void;
  onOpenTimer?: () => void;
  onOpenTeachers?: () => void;
  onOpenNotes?: () => void;
  onOpenHadith?: () => void;
  onOpenQuran?: () => void;
  onOpenSign?: () => void;
  onOpenPeer?: () => void;
  onOpenStudy?: () => void;
  initialPrayerOpen?: boolean;
  onOpenSubject?: (s: string) => void;
  onAddSubject?: () => void;
  onExplain?: () => void;
  onCorrect?: () => void;
  onQuiz?: () => void;
  onDismissNotice?: () => void;
};

const plant = require("../../assets/site/plant.png");

/** لون الكارت بشفافية — عشان الخلفية تبان ورا الكروت */
function alpha(hex: string, a: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

const STRIP_H = 104;
const STRIP_OPEN = 300;

/** الرئيسية — «يلا نكمّل» وكروت النهارده، ومنظر السما بيتكشف لما تسحب لتحت. */
export default function HomeView(props: Props) {
  const { data } = props;
  const { C } = useTheme();
  const insets = useSafeAreaInsets();

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "صباح الخير";
    if (h < 18) return "مساء الخير";
    return "مساء الخير";
  }, []);

  const daily = data.daily ?? {};
  const goal = daily.goalMinutes || 90;
  const done = Math.min(1, (daily.minutesToday || 0) / goal);
  const last = data.lastRead;

  return (
    <View style={{ flex: 1 }}>
      {/* خلفية full-bleed: بلوم طالع من تحت الشاشة ورا الكروت، وبيغيّر لونه مع الثيم */}
      <ScreenBackdrop />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* مساحة الهيدر المطلق فوق المحتوى */}
        <View style={{ height: insets.top + 76 }} />
        <PrayerStrip daily={daily} startOpen={!!props.initialPrayerOpen} onPress={() => props.onOpenTimer?.()} />
        <View style={{ paddingHorizontal: 16 }}>
          {/* بار البحث — زي المرجع */}
          <Pressable onPress={props.onOpenSearch} style={[{ marginTop: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingHorizontal: 14, height: 46, flexDirection: "row-reverse", alignItems: "center", gap: 10 }, shadowCard]}>
            <Feather name="search" size={17} color={T.inkSoft} />
            <Text style={{ fontFamily: F.body, fontSize: 13, color: T.placeholder, flex: 1, textAlign: "right" }}>ابحث في المنصة كلها...</Text>
          </Pressable>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: T.onBg, opacity: 0.75, textAlign: "right", marginTop: 14 }}>{greeting}</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 36, color: T.onBg, textAlign: "right" }}>يلا نكمّل</Text>

          {!!last && (
            <Pressable onPress={props.onOpenBook} style={[{ marginTop: 12, borderRadius: 22, backgroundColor: C.tealDeep, padding: 16 }, shadowCard]}>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
                <Image source={plant} style={{ width: 54, height: 64, resizeMode: "contain" }} />
                <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.body, fontSize: 13, color: "#F7F1E6", opacity: 0.8, textAlign: "right" }}>كمّل من مكانك</Text>
              <Text numberOfLines={1} style={{ fontFamily: F.xbold, fontSize: 19, lineHeight: 30, color: "#F7F1E6", textAlign: "right", marginTop: 2 }}>{last.title}</Text>
                </View>
              </View>
              <View style={{ height: 6, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.22)", marginVertical: 10, overflow: "hidden" }}>
                <View style={{ height: 6, width: `${Math.round((last.page / Math.max(1, last.pages)) * 100)}%`, backgroundColor: "#F7F1E6" }} />
              </View>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontFamily: F.body, fontSize: 11.5, color: "#F7F1E6", opacity: 0.75 }}>صفحة {last.page} من {last.pages}</Text>
                <View style={{ backgroundColor: T.brick, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 9 }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.onBrick }}>كمّل</Text>
                </View>
              </View>
            </Pressable>
          )}

          {/* مداخل الأقسام — التنقل بقى من هنا بدل الشريط السفلي */}
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {[
              { key: "library", label: "المكتبة", icon: "book-open", emoji: "📚", onPress: props.onOpenLibrary },
              { key: "study", label: "ذاكر", icon: "clipboard", emoji: "📝", onPress: props.onOpenStudy },
              { key: "reviews", label: "المراجعات", icon: "film", emoji: "🎬", onPress: props.onOpenPeer },
              { key: "chat", label: "الدردشة", icon: "message-circle", emoji: "💬", onPress: props.onOpenPeer },
            ].map((sec) => (
              <Pressable
                key={sec.key}
                onPress={sec.onPress}
                style={[{ width: "48.5%", borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingVertical: 16, paddingHorizontal: 10, alignItems: "center", justifyContent: "center", gap: 8 }, shadowCard]}
              >
                <Text style={{ fontSize: 40, lineHeight: 48 }}>{sec.emoji}</Text>
                <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.ink, textAlign: "center" }}>{sec.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", justifyContent: "space-between", marginTop: 18 }}>
            {QUICK.map((q) => (
              <Pressable
                key={q.key}
                onPress={() => quickPress(props, q.key)}
                style={{ width: "23%", alignItems: "center", gap: 7 }}
              >
                <View style={[{ width: 62, height: 62, borderRadius: 31, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }, shadowCard]}>
                  <Feather name={q.icon as any} size={26} color={T.brick} />
                </View>
                <Text style={{ fontFamily: F.bold, fontSize: 11.5, color: T.ink, textAlign: "center" }}>{q.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* أعرض الكتب — زي المرجع: عنوان كبير وصفوف كريمية */}
          <Text style={{ fontFamily: F.xbold, fontSize: 20, lineHeight: 30, color: T.ink, textAlign: "right", marginTop: 20, marginBottom: 10 }}>أعرض الكتب</Text>
          <View style={{ gap: 10 }}>
            {data.books.slice(0, 4).map((b, i) => (
              <Pressable key={`${b.title}-${i}`} onPress={props.onOpenLibrary} style={[{ borderRadius: 18, backgroundColor: T.card, paddingVertical: 14, paddingHorizontal: 14, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}>
                <View style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
                  <Feather name="book-open" size={14} color={T.tealDeep} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={2} style={{ fontFamily: F.bold, fontSize: 14.5, lineHeight: 23, color: T.ink, textAlign: "right" }}>{b.title}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, textAlign: "right", marginTop: 3 }}>{b.subject}</Text>
                </View>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 10 }}>
            <Pressable onPress={props.onOpenLibrary} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
              <Feather name="chevron-left" size={16} color={T.onBrick} />
            </Pressable>
            <Pressable onPress={props.onOpenLibrary} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
              <Feather name="chevron-right" size={16} color={T.onBrick} />
            </Pressable>
          </View>
          <View style={{ flexDirection: "row-reverse", gap: 10, marginTop: 10, alignItems: "stretch" }}>
            <Pressable onPress={props.onOpenTimer} style={[{ flex: 1, borderRadius: 22, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 16 }, shadowCard]}>
              <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right" }}>هدف النهارده</Text>
              <Text style={{ fontFamily: F.xbold, fontSize: 19, lineHeight: 28, color: T.ink, textAlign: "right", marginTop: 2 }}>
                {Math.round(daily.minutesToday || 0)} / {goal} د
              </Text>
              <View style={{ height: 6, borderRadius: 6, backgroundColor: T.border, marginTop: 10, overflow: "hidden" }}>
                <View style={{ height: 6, width: `${Math.round(done * 100)}%`, backgroundColor: T.brick }} />
              </View>
            </Pressable>
            <View style={[{ flex: 1, borderRadius: 22, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 16 }, shadowCard]}>
              <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right" }}>ستريك</Text>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6, marginTop: 2 }}>
                <Ionicons name="flame" size={20} color={T.brick} />
                <Text style={{ fontFamily: F.xbold, fontSize: 19, lineHeight: 28, color: T.ink }}>{daily.streakDays || 0} أيام</Text>
              </View>
              <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, textAlign: "right", marginTop: 10 }}>ورا بعض</Text>
            </View>
          </View>

          <Collapsible title="قنوات المدرسين" action="الكل" onAction={props.onOpenTeachers}>
          <View style={{ gap: 9, marginTop: 10 }}>
            {data.teachers.slice(0, 4).map((t, i) => (
              <Pressable key={`${t.name}-${i}`} onPress={props.onOpenTeachers} style={[{ borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 12, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.brick }}>{t.initial}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>{t.name}</Text>
                  <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, textAlign: "right" }}>{t.subject}</Text>
                </View>
                <Feather name="chevron-left" size={16} color={T.inkSoft} />
              </Pressable>
            ))}
          </View>
          </Collapsible>
        </View>
      </ScrollView>
    </View>
  );
}

const QUICK = [
  { key: "notes", icon: "edit-3", label: "ملاحظاتي" },
  { key: "hadith", icon: "book", label: "أحاديث" },
  { key: "quran", icon: "moon", label: "آيات" },
  { key: "sign", icon: "message-circle", label: "لغة الإشارة" },
  { key: "explain", icon: "mic", label: "اشرح" },
  { key: "quiz", icon: "target", label: "اختبرني" },
];

function quickPress(props: Props, key: string) {
  if (key === "notes") props.onOpenNotes?.();
  else if (key === "hadith") props.onOpenHadith?.();
  else if (key === "quran") props.onOpenQuran?.();
  else if (key === "sign") props.onOpenSign?.();
  else if (key === "explain") props.onExplain?.();
  else props.onQuiz?.();
}

function Collapsible({
  title,
  action,
  onAction,
  defaultOpen = false,
  children,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View style={{ marginTop: 18 }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingVertical: 10 }}
      >
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
          <Feather name={open ? "chevron-up" : "chevron-down"} size={18} color={T.onBg} />
          <Text style={{ fontFamily: F.xbold, fontSize: 15, lineHeight: 24, color: T.onBg }}>{title}</Text>
        </View>
        {!!action && (
          <Pressable onPress={onAction} hitSlop={8}>
            <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.brick }}>{action}</Text>
          </Pressable>
        )}
      </Pressable>
      {open && children}
    </View>
  );
}

/** شريط الصلاة — رفيع في الأول (الصلاة الجاية بس)، وبيتفتح بالسحب لتحت على الخمس صلوات. */
function PrayerStrip({ daily, onPress, startOpen = false }: { daily: DailyData; onPress: () => void; startOpen?: boolean }) {
  const { C } = useTheme();
  const [open, setOpen] = useState(startOpen);
  const anim = useRef(new Animated.Value(startOpen ? STRIP_OPEN : STRIP_H)).current;

  const toggle = (to: boolean) => {
    if (to === open) return;
    setOpen(to);
    Animated.timing(anim, {
      toValue: to ? STRIP_OPEN : STRIP_H,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  };

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 6,
      onPanResponderRelease: (_e, g) => {
        // سيب الإصبع: لو سحبت لتحت بيفضل مفتوح، غير كده بيقفل
        toggle(g.dy > 16);
      },
    }),
  ).current;

  const rows = (daily.times ?? []).filter((t) => t.label !== "الشروق");
  const nextLabel = daily.prayer?.label;

  return (
    <Animated.View style={{ height: anim, backgroundColor: "transparent", overflow: "hidden" }} {...pan.panHandlers}>
      <Pressable onPress={() => toggle(!open)} style={{ paddingTop: 8, paddingBottom: 10, paddingHorizontal: 16, alignItems: "center" }}>
        {/* سطح هادي ورا المواقيت: بيقول إن فيه حاجة بتنسحب من غير ما يبقى بانل */}
        <View
          style={{
            alignSelf: "stretch",
            borderRadius: 18,
            paddingTop: 8,
            paddingBottom: 7,
            paddingHorizontal: 14,
            alignItems: "center",
            backgroundColor: C.dark ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.42)",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: C.dark ? 0.18 : 0.05,
            shadowRadius: 8,
            elevation: 1,
          }}
        >
          <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.creamText, opacity: 0.7 }}>
            {new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}
          </Text>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8, marginTop: 4 }}>
            <Feather name="bell" size={14} color={T.creamText} style={{ opacity: 0.75 }} />
            <Text style={{ fontFamily: F.xbold, fontSize: 17, color: T.creamText }}>
              {daily.prayer ? `${daily.prayer.label} · ${daily.prayer.time}` : "مواقيت الصلاة"}
            </Text>
          </View>
          <Feather name={open ? "chevron-up" : "chevron-down"} size={12} color={T.creamText} style={{ opacity: 0.4, marginTop: 3 }} />
        </View>
      </Pressable>

      {open && (
      <View style={{ paddingHorizontal: 16, paddingBottom: 12, gap: 4 }}>
        {rows.map((t) => {
          const on = t.label === nextLabel;
          return (
            <Pressable
              key={t.label}
              onPress={onPress}
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 12,
                backgroundColor: on ? "rgba(246,236,220,0.16)" : "transparent",
              }}
            >
              <Text style={{ fontFamily: on ? F.xbold : F.body, fontSize: 13, color: T.creamText }}>{t.label}</Text>
              <Text style={{ fontFamily: on ? F.xbold : F.body, fontSize: 13, color: T.creamText, opacity: on ? 1 : 0.8 }}>{t.time}</Text>
            </Pressable>
          );
        })}
        {!rows.length && (
          <Text style={{ fontFamily: F.body, fontSize: 12, color: T.creamText, opacity: 0.75, textAlign: "right" }}>
            افتح «مواقيت الصلاة» من أدوات ذاكر عشان تظبط المدينة.
          </Text>
        )}
      </View>
      )}
    </Animated.View>
  );
}

import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { F, T, shadowCard } from "../parity";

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
  onOpenLibrary?: () => void;
  onOpenAssistant?: () => void;
  onOpenTimer?: () => void;
  onOpenTeachers?: () => void;
  onOpenNotes?: () => void;
  onOpenHadith?: () => void;
  onOpenQuran?: () => void;
  onOpenSign?: () => void;
  onOpenPeer?: () => void;
  onOpenSubject?: (s: string) => void;
  onAddSubject?: () => void;
  onExplain?: () => void;
  onCorrect?: () => void;
  onQuiz?: () => void;
  onDismissNotice?: () => void;
};

const SKY_H = 176;

/** الرئيسية — «يلا نكمّل» وكروت النهارده، ومنظر السما بيتكشف لما تسحب لتحت. */
export default function HomeView(props: Props) {
  const { data } = props;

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
      <ScrollView contentContainerStyle={{ paddingBottom: 170 }} showsVerticalScrollIndicator={false}>
        <SkyScene daily={daily} onPress={() => props.onOpenTimer?.()} />
        <View style={{ paddingHorizontal: 16 }}>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: T.onBg, opacity: 0.75, textAlign: "right", marginTop: 14 }}>{greeting}</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 36, color: T.onBg, textAlign: "right" }}>يلا نكمّل</Text>

          {!!last && (
            <Pressable onPress={props.onOpenBook} style={[{ marginTop: 14, borderRadius: 22, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 16 }, shadowCard]}>
              <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right" }}>كمّل من مكانك</Text>
              <Text numberOfLines={1} style={{ fontFamily: F.xbold, fontSize: 18, lineHeight: 28, color: T.ink, textAlign: "right", marginTop: 2 }}>{last.title}</Text>
              <View style={{ height: 6, borderRadius: 6, backgroundColor: T.border, marginVertical: 10, overflow: "hidden" }}>
                <View style={{ height: 6, width: `${Math.round((last.page / Math.max(1, last.pages)) * 100)}%`, backgroundColor: T.brick }} />
              </View>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft }}>صفحة {last.page} من {last.pages}</Text>
                <View style={{ backgroundColor: T.brick, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 9 }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.onBrick }}>كمّل</Text>
                </View>
              </View>
            </Pressable>
          )}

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
              <Text style={{ fontFamily: F.xbold, fontSize: 19, lineHeight: 28, color: T.ink, textAlign: "right", marginTop: 2 }}>{daily.streakDays || 0} أيام</Text>
              <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, textAlign: "right", marginTop: 10 }}>ورا بعض</Text>
            </View>
          </View>

          <Pressable
            onPress={() => props.onOpenTimer?.()}
            style={[{ marginTop: 10, borderRadius: 22, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 14, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}
          >
            <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
              <Feather name="moon" size={20} color={T.brick} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.ink, textAlign: "right" }}>
                {daily.prayer ? `${daily.prayer.label} ${daily.prayer.time}` : "مواقيت الصلاة"}
              </Text>
              <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, textAlign: "right" }}>
                {daily.prayer ? "الصلاة الجاية" : "حدّد مدينتك من الأدوات"}
              </Text>
            </View>
            <Feather name="chevron-left" size={18} color={T.inkSoft} />
          </Pressable>

          <Collapsible title="أدوات سريعة" defaultOpen>
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {QUICK.map((q) => (
              <Pressable
                key={q.key}
                onPress={() => quickPress(props, q.key)}
                style={{ width: "31.5%", borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingVertical: 12, alignItems: "center", gap: 6 }}
              >
                <Feather name={q.icon as any} size={21} color={T.brick} />
                <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.inkSoft }}>{q.label}</Text>
              </Pressable>
            ))}
          </View>
          </Collapsible>

          <Collapsible title="أحدث الكتب" action="كل المكتبة" onAction={props.onOpenLibrary} defaultOpen>
          <View style={{ gap: 9, marginTop: 10 }}>
            {data.books.slice(0, 4).map((b, i) => (
              <Pressable key={`${b.title}-${i}`} onPress={props.onOpenLibrary} style={[{ borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 12, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}>
                <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
                  <Feather name="book" size={18} color={T.brick} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontFamily: F.bold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>{b.title}</Text>
                  <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, textAlign: "right" }}>{b.subject}</Text>
                </View>
                <Feather name="chevron-left" size={16} color={T.inkSoft} />
              </Pressable>
            ))}
          </View>
          </Collapsible>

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

/** منظر السما + مواقيت اليوم — بيتكشف لما تسحب لتحت أو تدوس كارت الصلاة. */
function SkyScene({ daily, onPress }: { daily: DailyData; onPress: () => void }) {
  return (
    <View style={{ height: SKY_H, backgroundColor: T.tealDeep, overflow: "hidden" }}>
      <Svg width="100%" height={120} style={{ position: "absolute", bottom: 0, left: 0 }} viewBox="0 0 400 110" preserveAspectRatio="none">
        <Path d="M0 70Q90 20 190 70T400 50V110H0z" fill={T.headerTop} opacity={0.85} />
        <Path d="M0 95Q120 50 240 92T400 85V110H0z" fill={T.cream} />
      </Svg>
      <Pressable onPress={onPress} style={{ paddingTop: 18, paddingHorizontal: 16 }}>
        <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.creamText, textAlign: "center", opacity: 0.85 }}>الصلاة الجاية</Text>
        <Text style={{ fontFamily: F.xbold, fontSize: 24, color: T.creamText, textAlign: "center" }}>
          {daily.prayer ? `${daily.prayer.label} ${daily.prayer.time}` : "—"}
        </Text>
        <View style={{ flexDirection: "row-reverse", justifyContent: "center", gap: 12, marginTop: 8 }}>
          {(daily.times ?? []).slice(0, 4).map((t) => (
            <Text key={t.label} style={{ fontFamily: F.body, fontSize: 11, color: T.creamText, opacity: 0.8 }}>
              {t.label} {t.time}
            </Text>
          ))}
        </View>
      </Pressable>
      <View style={{ position: "absolute", top: SKY_H - 34, left: 0, right: 0, alignItems: "center" }} pointerEvents="none">
        <Text style={{ fontFamily: F.body, fontSize: 10, color: T.creamText, opacity: 0.45 }}>اسحب لتحت تشوف المنظر</Text>
      </View>
    </View>
  );
}

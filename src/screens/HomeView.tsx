import React, { useRef, useState } from "react";
import { Animated, PanResponder, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { F, T } from "../parity";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NAV_SPACE } from "../chrome";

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

const CREAM = "#F5ECDB";
const BAND = "#123C38";
const OPEN_H = 196;

/** أرقام عربية-هندية موحّدة، عشان الشريط والقايمة ما يتناقضوش في الشكل */
const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (s: string) => String(s).replace(/[0-9]/g, (d) => AR[Number(d)]);

/** الرئيسية — زي الصورة اللي عمر بعتها بالحرف. */
export default function HomeView(props: Props) {
  const { data } = props;
  const insets = useSafeAreaInsets();
  const daily = data.daily ?? {};
  const last = data.lastRead;
  const goal = daily.goalMinutes ?? 90;
  const done = daily.minutesToday ?? 0;
  const streak = daily.streakDays ?? 0;
  const times = daily.times ?? [];
  const nextLabel = daily.prayer?.label ?? "";
  const nextTime = times.find((x) => x.label === nextLabel)?.time ?? daily.prayer?.time ?? "";
  const nextText = nextLabel && nextTime ? `${nextLabel} ${ar(nextTime)}` : "—";

  // السحب لتحت: بيتكشف منظر المواقيت، ومفيش أي حاجة منه ظاهرة في الحالة العادية
  const h = useRef(new Animated.Value(props.initialPrayerOpen ? OPEN_H : 0)).current;
  const [open, setOpen] = useState(!!props.initialPrayerOpen);
  const openRef = useRef(false);
  openRef.current = open;

  const setH = (v: number) => h.setValue(Math.max(0, Math.min(OPEN_H, v)));
  const snap = (to: boolean) => {
    setOpen(to);
    Animated.timing(h, { toValue: to ? OPEN_H : 0, duration: 240, useNativeDriver: false }).start();
  };
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_e, g) => setH((openRef.current ? OPEN_H : 0) + g.dy),
      onPanResponderRelease: (_e, g) => {
        const base = openRef.current ? OPEN_H : 0;
        const v = base + g.dy;
        snap(v > OPEN_H * 0.4);
      },
      onPanResponderTerminate: () => snap(openRef.current),
    }),
  ).current;

  const tiles = [
    { key: "library", label: "المكتبة", icon: "book-open", onPress: props.onOpenLibrary },
    { key: "study", label: "ذاكر", icon: "clipboard", onPress: props.onOpenStudy },
    { key: "reviews", label: "المراجعات", icon: "film", onPress: props.onOpenPeer },
    { key: "chat", label: "الدردشة", icon: "message-circle", onPress: props.onOpenPeer },
  ] as const;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: NAV_SPACE + 8 }}
      showsVerticalScrollIndicator={false}
      scrollEnabled={!open}
    >
      {/* مساحة الهيدر المطلق */}
      <View style={{ height: insets.top + 84 }} />

      {/* شريط الصلاة الجاية + السحب لتحت */}
      <View style={{ backgroundColor: BAND }} {...pan.panHandlers}>
        <View style={{ paddingTop: 18, alignItems: "center" }}>
          <Text style={{ fontFamily: F.body, fontSize: 14, color: CREAM, opacity: 0.8 }}>الصلاة الجاية</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 30, lineHeight: 46, color: CREAM, marginTop: 4 }}>
            {nextText}
          </Text>
        </View>
        <Animated.View style={{ height: h, overflow: "hidden" }}>
          <View style={{ paddingHorizontal: 18, paddingTop: 8 }}>
            {times.map((t) => (
              <View key={t.label} style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: "rgba(245,236,219,0.14)" }}>
                <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: CREAM }}>{t.label}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 13.5, color: CREAM, opacity: 0.85 }}>{ar(t.time)}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </View>

      {/* الموجة اللي حرفها بيعمل الانحناء + الهنت */}
      <View style={{ height: 58, marginTop: -1 }}>
        <Svg width="100%" height="58" viewBox="0 0 360 58" preserveAspectRatio="none" style={{ position: "absolute", top: 0 }}>
          <Path d="M0,0 L360,0 L360,6 C250,44 120,56 0,22 Z" fill={BAND} />
        </Svg>
        <Text style={{ position: "absolute", top: 24, left: 0, right: 0, fontFamily: F.body, fontSize: 12.5, color: CREAM, opacity: 0.4, textAlign: "center" }}>
          {open ? "اسحب لفوق تقفل" : "اسحب لتحت تشوف المنظر"}
        </Text>
      </View>

      {/* التحية */}
      <View style={{ paddingHorizontal: 18, marginTop: 2, alignItems: "flex-start" }}>
        <Text style={{ fontFamily: F.body, fontSize: 13, color: T.onBg, opacity: 0.7 }}>مساء الخير</Text>
        <Text style={{ fontFamily: F.xbold, fontSize: 26, lineHeight: 40, color: T.onBg }}>يلا نكمّل</Text>
      </View>

      {/* ٢×٢ كروت */}
      <View style={{ paddingHorizontal: 15, marginTop: 10, gap: 10 }}>
        {[0, 2].map((r) => (
          <View key={r} style={{ flexDirection: "row", gap: 10 }}>
            {tiles.slice(r, r + 2).map((t) => (
              <Pressable key={t.key} onPress={t.onPress} style={{ flex: 1, height: 60, borderRadius: 18, backgroundColor: CREAM, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12 }}>
                <View style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: "#F7E7DC", alignItems: "center", justifyContent: "center" }}>
                  <Feather name={t.icon as any} size={15} color={T.brick} />
                </View>
                <Text style={{ fontFamily: F.bold, fontSize: 15, color: "#2A2018" }}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
        ))}
      </View>

      {/* كمّل من مكانك */}
      <Pressable onPress={props.onOpenBook} style={{ marginHorizontal: 15, marginTop: 12, borderRadius: 20, backgroundColor: CREAM, padding: 16 }}>
        <Text style={{ fontFamily: F.body, fontSize: 12.5, color: "#75665A", textAlign: "right" }}>كمّل من مكانك</Text>
        <Text numberOfLines={2} style={{ fontFamily: F.xbold, fontSize: 17, lineHeight: 27, color: "#2A2018", textAlign: "right", marginTop: 2 }}>
          {last ? last.title : "لسه مبدئتش كتاب — اختار واحد من المكتبة"}
        </Text>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: "#E6D6C2", marginTop: 12, overflow: "hidden", flexDirection: "row-reverse" }}>
          <View style={{ width: `${last && last.pages ? Math.max(4, Math.round((last.page / last.pages) * 100)) : 0}%`, backgroundColor: T.brick }} />
        </View>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
          <Pressable onPress={props.onOpenBook} style={{ backgroundColor: T.brick, borderRadius: 14, paddingHorizontal: 22, paddingVertical: 11 }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 14, color: "#F5ECDB" }}>كمّل</Text>
          </Pressable>
          <Text style={{ fontFamily: F.body, fontSize: 12.5, color: "#75665A" }}>
            {last ? `صفحة ${last.page} من ${last.pages}` : "صفحة ١ من ٨"}
          </Text>
        </View>
      </Pressable>

      {/* ستريك + هدف النهارده */}
      <View style={{ paddingHorizontal: 15, marginTop: 12, flexDirection: "row-reverse", gap: 10 }}>
        <View style={{ flex: 1, borderRadius: 20, backgroundColor: CREAM, padding: 14, minHeight: 104, alignItems: "center" }}>
          <Text style={{ fontFamily: F.body, fontSize: 12.5, color: "#75665A", alignSelf: "flex-end" }}>ستريك</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 22, color: "#2A2018", marginTop: 6 }}>{streak} أيام</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: "#75665A", marginTop: 6 }}>{streak > 0 ? "ورا بعض" : "ورا بعض"}</Text>
        </View>
        <View style={{ flex: 1, borderRadius: 20, backgroundColor: CREAM, padding: 14, minHeight: 104 }}>
          <Text style={{ fontFamily: F.body, fontSize: 12.5, color: "#75665A", alignSelf: "flex-end" }}>هدف النهارده</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 22, color: "#2A2018", marginTop: 6, textAlign: "center" }}>{done} / {goal} د</Text>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: "#E6D6C2", marginTop: 12, overflow: "hidden", flexDirection: "row-reverse" }}>
            <View style={{ width: `${Math.min(100, Math.round((done / Math.max(1, goal)) * 100))}%`, backgroundColor: T.brick }} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

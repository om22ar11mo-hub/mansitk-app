import React, { useRef, useState } from "react";
import { Animated, PanResponder, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { BookIcon, ChatIcon, CheckSquareIcon, ChevronLeftIcon, ClockIcon, FileTextIcon, SparkIcon } from "../design/Icons";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F } from "../parity";
import { ThemeSwitchPill } from "../chrome";
import { BatteryIcon, SignalIcon, WifiIcon } from "../design/Icons";
import { useTheme } from "../theme";
import { tok } from "../design/tokens";
import { Ic } from "../design/FeatherIcon";

/** أرقام عربية-هندية زي الموكاب */
const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (s: string | number) => String(s).replace(/[0-9]/g, (d) => AR[Number(d)]);

export type HomeNewData = {
  greeting?: string;
  dateLine?: string;
  next?: { label: string; time: string; left?: string } | null;
  times?: { label: string; time: string; past?: boolean }[];
  city?: string;
  updatedAt?: string;
  resume?: { subject: string; unit: string; title: string; meta: string; pct: number; page: number; pages: number } | null;
  tip?: { title: string; text: string } | null;
  news?: { day: string; month: string; title: string; meta: string }[];
};

type Props = {
  data: HomeNewData;
  initialP?: number;
  onOpenLibrary?: () => void;
  onOpenStudy?: () => void;
  onOpenReviews?: () => void;
  onOpenChat?: () => void;
  onOpenAssistant?: () => void;
  onOpenTimer?: () => void;
  onOpenResearch?: () => void;
  onOpenSign?: () => void;
  onOpenExam?: () => void;
  onOpenTools?: () => void;
  onOpenAccount?: () => void;
};



export default function HomeNew(props: Props) {
  // ساعة حقيقية في شريط الحالة (كانت وقت ثابت من الموكاب)
  const [clock, setClock] = React.useState(() => {
    const d = new Date();
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  });
  React.useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setClock(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`);
    }, 20000);
    return () => clearInterval(id);
  }, []);
  const { data } = props;
  const insets = useSafeAreaInsets();
  const { themeId } = useTheme();
  const dark = themeId !== "glowDay";
  const T = tok(dark);

  // الورقة بتاخد طول الشاشة كلها وهي مفتوحة، فمفيش محتوى بيتلمّح تحت الشريط
  const { height: winH } = useWindowDimensions();
  const SHEET_H = winH;
  const p = useRef(new Animated.Value(props.initialP ?? 0)).current;
  const pRef = useRef(props.initialP ?? 0);
  const [open, setOpen] = useState((props.initialP ?? 0) > 0.5);
  p.addListener(({ value }) => { pRef.current = value; });

  const animateTo = (to: number) => {
    setOpen(to > 0.5);
    if (to === 0) {
      // سحبة قصيرة: بتعمل بصة وبعدين ترجع بنطة
      Animated.spring(p, { toValue: 0, useNativeDriver: false, friction: 9, tension: 90 }).start();
    } else {
      Animated.timing(p, { toValue: to, duration: 220, useNativeDriver: false }).start();
    }
  };

  const dragY = useRef(0);
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onMoveShouldSetPanResponderCapture: (_e, g) => Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_e, g) => {
        const base = open ? SHEET_H : 0;
        const v = Math.max(0, Math.min(SHEET_H, base + g.dy));
        p.setValue(v / SHEET_H);
      },
      onPanResponderRelease: (_e, g) => {
        const v = pRef.current;
        animateTo(v > 0.55 || g.vy > 0.35 ? 1 : 0);
      },
      onPanResponderTerminate: () => animateTo(pRef.current > 0.55 ? 1 : 0),
    }),
  ).current;

  const sheetH = p.interpolate({ inputRange: [0, 1], outputRange: [0, SHEET_H] });
  const tickerOp = p.interpolate({ inputRange: [0, 0.25], outputRange: [1, 0], extrapolate: "clamp" });
  const topOp = p.interpolate({ inputRange: [0.03, 0.12], outputRange: [0, 1], extrapolate: "clamp" });
  const peekOp = p.interpolate({ inputRange: [0.04, 0.12, 0.3, 0.42], outputRange: [0, 1, 1, 0], extrapolate: "clamp" });
  const mainOp = p.interpolate({ inputRange: [0.43, 0.52], outputRange: [0, 1], extrapolate: "clamp" });
  const mainY = p.interpolate({ inputRange: [0, 1], outputRange: [22, 0] });
  const footOp = p.interpolate({ inputRange: [0.92, 1], outputRange: [0, 1], extrapolate: "clamp" });
  // المحتوى اللي تحت الورقة بيرجع لورا: يبهت ويصغر شوية، والشريط بيفضل نضيف
  const contentOp = p.interpolate({ inputRange: [0, 1], outputRange: [1, 0.12], extrapolate: "clamp" });
  const contentScale = p.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96], extrapolate: "clamp" });
  const blurOp = p.interpolate({ inputRange: [0.02, 0.35], outputRange: [0, 1], extrapolate: "clamp" });
  const rowOp = (i: number) => p.interpolate({ inputRange: [0.56 + i * 0.065, 0.63 + i * 0.065], outputRange: [0, 1], extrapolate: "clamp" });

  const next = data.next;
  const times = data.times ?? [];

  const secHead = (n: string, title: string, more?: string, onMore?: () => void) => (
    <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.brick, minWidth: 11, textAlign: "center" }}>{n}</Text>
      <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.ink }}>{title}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: T.line }} />
      {more ? <Pressable onPress={onMore}><Text style={{ fontFamily: F.bold, fontSize: 10, color: T.muted }}>{more}</Text></Pressable> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: T.paper }}>
      {/* الهيدر: شريط الحالة + الماستهيد */}
      <View style={{ backgroundColor: T.head, borderBottomWidth: 1, borderBottomColor: T.line, paddingTop: insets.top }}>
        <View style={{ height: 27, flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <SignalIcon color={T.ink} />
            <WifiIcon color={T.ink} />
            {/* البطارية */}
            <BatteryIcon color={T.ink} fill={T.brick} />
          </View>
          <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.ink, letterSpacing: -0.1 }}>{ar(clock)}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingBottom: 2 }}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 7 }}>
            <BookIcon color={T.brick} />
            <Text style={{ fontFamily: F.xbold, fontSize: 17, color: T.ink, letterSpacing: -0.3 }}>منصتك</Text>
          </View>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
            <ThemeSwitchPill />
            <Pressable onPress={props.onOpenAccount} accessibilityLabel="حسابي" style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
              <Ic name="user" size={16} color={T.ink} />
            </Pressable>
          </View>
        </View>
      </View>

      {/* ورقة مواقيت الصلاة: بتتفتح من تحت الهيدر بالسحب */}
      <Animated.View style={{ height: sheetH, overflow: "hidden", backgroundColor: T.paper }} {...pan.panHandlers}>
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: SHEET_H }}>
          <Animated.View style={{ opacity: topOp, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingTop: 16 }}>
            <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
              <View style={{ width: 2, height: 11, borderRadius: 1, backgroundColor: T.brick }} />
              <Text style={{ fontFamily: F.bold, fontSize: 10, color: T.muted }}>مواقيت الصلاة</Text>
            </View>
            <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 5 }}>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: T.brick }} />
              <Text style={{ fontFamily: F.bold, fontSize: 10, color: T.muted }}>{data.dateLine ?? ""}</Text>
            </View>
          </Animated.View>

          <Animated.View style={{ opacity: peekOp, flexDirection: "row-reverse", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 18, marginTop: 26 }}>
            <View style={{ flexDirection: "row-reverse", alignItems: "baseline", gap: 8 }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 19, color: T.ink }}>{next?.label ?? ""}</Text>
              <Text style={{ fontFamily: F.xbold, fontSize: 19, color: T.ink }}>{ar(next?.time ?? "")}</Text>
            </View>
            <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.brick }}>{next?.left ?? ""}</Text>
          </Animated.View>

          <Animated.View style={{ opacity: mainOp, transform: [{ translateY: mainY }], paddingHorizontal: 18, marginTop: 30 }}>
            {next ? (
              <>
                <Text style={{ fontFamily: F.bold, fontSize: 9.5, color: T.muted }}>الصلاة الجاية</Text>
                <Text style={{ fontFamily: F.xbold, fontSize: 32, color: T.ink, marginTop: 1 }}>{next.label}</Text>
                <Text style={{ fontFamily: F.xbold, fontSize: 58, color: T.ink, marginTop: 3 }}>{ar(next.time)}</Text>
                <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.brick, marginTop: 9 }}>{next.left}</Text>
              </>
            ) : (
              <Text style={{ fontFamily: F.bold, fontSize: 9.5, color: T.muted }}>مواقيت النهارده</Text>
            )}

            <View style={{ marginTop: next ? 30 : 12 }}>
              {times.length === 0 && (
                <View style={{ borderTopWidth: 1, borderTopColor: T.line, paddingTop: 14, paddingBottom: 6 }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 12.5, color: T.ink }}>مش قادرين نجيب مواقيت الصلاة دلوقتي</Text>
                  <Text style={{ fontFamily: F.reg, fontSize: 11, color: T.muted, marginTop: 4 }}>اتأكد من النت، والمواقيت هتنزل لوحدها أول ما الرئيسية تتفتح تاني.</Text>
                </View>
              )}
              {times.map((t, i) => (
                <Animated.View key={t.label} style={{ opacity: rowOp(i), flexDirection: "row-reverse", alignItems: "baseline", justifyContent: "space-between", paddingVertical: 12, borderTopWidth: 1, borderTopColor: T.line }}>
                  <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
                    {t.label === next?.label && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: T.brick }} />}
                    <Text style={{ fontFamily: F.bold, fontSize: 13, color: t.past ? T.muted : t.label === next?.label ? T.ink : T.muted, opacity: t.past ? 0.7 : 1 }}>{t.label}</Text>
                  </View>
                  <Text style={{ fontFamily: F.xbold, fontSize: 17, color: t.label === next?.label ? T.brick : T.ink, opacity: t.past ? 0.7 : 1 }}>{ar(t.time)}</Text>
                </Animated.View>
              ))}
            </View>

            <Animated.View style={{ opacity: footOp, borderTopWidth: 1, borderTopColor: T.line, paddingTop: 9, flexDirection: "row-reverse", justifyContent: "space-between", marginTop: 6 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 9, color: T.muted }}>مواقيت الصلاة بتوقيت {data.city ?? "القاهرة"}</Text>
              <Text style={{ fontFamily: F.bold, fontSize: 9, color: T.ink2 }}>{data.updatedAt ?? ""}</Text>
            </Animated.View>
          </Animated.View>
        </View>
      </Animated.View>

      <Animated.View style={{ flex: 1, opacity: contentOp, transform: [{ scale: contentScale }] }}>
      {/* الشريط الصغير + التحية — من هنا بتبدأ السحبة، ومش بيتحدد نص */}
      <View
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(e: any) => { dragY.current = e.nativeEvent.pageY; }}
        onResponderMove={(e: any) => {
          const dy = dragY.current - e.nativeEvent.pageY; /* لفوق = فتح */
          const base = open ? SHEET_H : 0;
          p.setValue(Math.max(0, Math.min(SHEET_H, base + dy)) / SHEET_H);
        }}
        onResponderRelease={(e: any) => {
          const dy = dragY.current - e.nativeEvent.pageY;
          const v = Math.max(0, Math.min(SHEET_H, (open ? SHEET_H : 0) + dy)) / SHEET_H;
          animateTo(v >= 0.42 ? 1 : 0);
        }}
        style={{ userSelect: "none" } as any}
      >
      <Pressable onPress={() => animateTo(open ? 0 : 1)} accessibilityLabel="مواقيت الصلاة">
      <Animated.View style={{ opacity: tickerOp, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: T.line }}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 5 }}>
          <View style={{ width: 2, height: 12, borderRadius: 1, backgroundColor: T.brick }} />
          <Text style={{ fontFamily: F.bold, fontSize: 10, color: T.muted }}>الصلاة الجاية</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.ink }}>{next ? `${next.label} ${ar(next.time)}` : "—"}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 5 }}>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: T.brick }} />
          <Text style={{ fontFamily: F.bold, fontSize: 10, color: T.muted }}>{data.dateLine ?? ""}</Text>
        </View>
      </Animated.View>
      </Pressable>

      <Pressable onPress={() => animateTo(open ? 0 : 1)}>
        <View style={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 10 }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 26, color: T.ink, letterSpacing: -0.5 }}>{data.greeting ?? "أهلاً"}</Text>
        </View>
      </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 90 }} showsVerticalScrollIndicator={false} scrollEnabled={!open}>
        {/* ١ — كمّل مذاكرتك */}
        <View style={{ paddingHorizontal: 18, paddingBottom: 11 }}>
          {secHead("١", "كمّل مذاكرتك", "الكل", props.onOpenLibrary)}
          {data.resume ? (
            <Pressable onPress={props.onOpenLibrary} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 11, padding: 10, borderWidth: 1, borderColor: T.lineStrong, borderRadius: 4, backgroundColor: T.paper3 }}>
              <View style={{ width: 54, height: 74, borderRadius: 2, backgroundColor: T.cover, padding: 7, justifyContent: "space-between" }}>
                <Text style={{ fontFamily: F.bold, fontSize: 7.5, color: T.coverInk, opacity: 0.72 }}>{data.resume.subject}</Text>
                <Text style={{ fontFamily: F.xbold, fontSize: 11.5, color: T.coverInk }}>{data.resume.unit}</Text>
                <View style={{ width: 14, height: 2, borderRadius: 1, backgroundColor: T.brick2 }} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={{ fontFamily: F.xbold, fontSize: 12.5, color: T.ink }}>{data.resume.title}</Text>
                <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 9.5, color: dark ? T.muted : T.ink2, marginTop: 1 }}>{data.resume.meta}</Text>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: T.track, marginVertical: 7 }}>
                  <View style={{ height: 6, borderRadius: 3, width: `${Math.max(0, Math.min(100, data.resume.pct))}%`, backgroundColor: T.brick }} />
                </View>
                <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
                  <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 4 }}>
                    <Text style={{ fontFamily: F.xbold, fontSize: 9, color: dark ? T.brick : "#FCF7EC", backgroundColor: dark ? "transparent" : T.brick, paddingHorizontal: dark ? 0 : 5, paddingVertical: dark ? 0 : 1.5, borderRadius: 2 }}>{ar(data.resume.pct)}٪</Text>
                    <Text style={{ fontFamily: F.bold, fontSize: 9, color: T.muted }}>خلّصت</Text>
                  </View>
                  <Text style={{ fontFamily: F.bold, fontSize: 9, color: T.muted }}>صفحة {ar(data.resume.page)} من {ar(data.resume.pages)}</Text>
                </View>
              </View>
              <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
                <ChevronLeftIcon color={T.ink} size={13} />
              </View>
            </Pressable>
          ) : (
            <Pressable onPress={props.onOpenLibrary} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 11, padding: 12, borderWidth: 1, borderColor: T.lineStrong, borderStyle: "dashed", borderRadius: 4 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: T.paper3 }}>
                <BookIcon size={16} color={T.brick} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontFamily: F.xbold, fontSize: 12, color: T.ink }}>لسه مابدأتش مذاكرة</Text>
                <Text style={{ fontFamily: F.body, fontSize: 9.5, color: dark ? T.muted : T.ink2, marginTop: 2 }}>افتح المكتبة وابدأ من أول وحدة — بنحفظ مكانك لوحدنا.</Text>
              </View>
              <ChevronLeftIcon size={13} color={T.muted} />
            </Pressable>
          )}
        </View>

        {/* ٢ — أدوات المذاكرة */}
        <View style={{ paddingHorizontal: 18, paddingBottom: 11 }}>
          {secHead("٢", "أدوات المذاكرة", "كل الأدوات", props.onOpenTools)}
          <View style={{ flexDirection: "row-reverse" }}>
            {[
              { Icon: SparkIcon, label: "مساعد\nالدراسة", on: props.onOpenAssistant },
              { Icon: CheckSquareIcon, label: "صحّح\nامتحانك", on: props.onOpenExam },
              { Icon: ClockIcon, label: "مؤقت\nالمذاكرة", on: props.onOpenTimer },
              { Icon: FileTextIcon, label: "الأبحاث\nوالمشاريع", on: props.onOpenResearch },
              { Icon: ChatIcon, label: "مترجم\nالإشارة", on: props.onOpenSign },
            ].map((t) => (
              <Pressable key={t.label} onPress={t.on} style={{ flex: 1, alignItems: "center", gap: 6, paddingVertical: 6 }}>
                <t.Icon color={T.ink} size={22} />
                <Text style={{ fontFamily: F.bold, fontSize: 8.5, color: T.ink2, textAlign: "center", lineHeight: 11 }}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ٣ — نصيحة اليوم */}
        {data.tip ? (
          <View style={{ paddingHorizontal: 18, paddingBottom: 11 }}>
            {secHead("٣", "نصيحة اليوم")}
            <View style={{ borderRadius: 4, borderWidth: 1, borderColor: dark ? T.line : T.lineStrong, borderRightWidth: 3, borderRightColor: T.brickD, backgroundColor: dark ? T.paper3 : T.paper4, overflow: "hidden" }}>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6, backgroundColor: dark ? "transparent" : T.brick, paddingHorizontal: 10, paddingVertical: 7 }}>
                <SparkIcon size={12} color={dark ? T.brick : "#FFF1D9"} />
                <Text style={{ fontFamily: F.xbold, fontSize: 10, color: dark ? T.ink : "#FFF6E6" }}>{data.tip.title}</Text>
                <View style={{ flex: 1 }} />
                <Text style={{ fontFamily: F.bold, fontSize: 9, color: dark ? T.muted : "rgba(255,246,230,.85)" }}>اسأله حاجة</Text>
                <ChevronLeftIcon size={9} color={dark ? T.muted : "rgba(255,246,230,.85)"} />
              </View>
              <Text style={{ fontFamily: F.body, fontSize: 13.5, lineHeight: 23, color: T.ink, paddingHorizontal: 11, paddingVertical: 9 }}>{data.tip.text}</Text>
            </View>
          </View>
        ) : null}

        {/* ٤ — آخر الإعلانات */}
        <View style={{ paddingHorizontal: 18 }}>
          {secHead("٤", "آخر الإعلانات", "شوف الكل")}
          {!data.news?.length && (
            <View style={{ borderTopWidth: 1, borderTopColor: T.line, paddingVertical: 12 }}>
              <Text style={{ fontFamily: F.body, fontSize: 10, color: T.muted }}>مفيش إعلانات جديدة دلوقتي — أول ما ينزل إعلان هتلاقيه هنا.</Text>
            </View>
          )}
          {data.news?.map((n, i) => (
              <View key={i} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 9, paddingVertical: 6, borderBottomWidth: i === data.news!.length - 1 ? 0 : 1, borderBottomColor: T.line }}>
                <View style={{ width: 34, alignItems: "center", borderLeftWidth: 1, borderLeftColor: T.line, paddingLeft: 9 }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink }}>{ar(n.day)}</Text>
                  <Text style={{ fontFamily: F.bold, fontSize: 8, color: dark ? T.muted : T.ink2, marginTop: 2 }}>{n.month}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text numberOfLines={1} style={{ fontFamily: F.bold, fontSize: 11, color: T.ink }}>{n.title}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 8.5, color: T.muted, marginTop: 1 }}>{n.meta}</Text>
                </View>
              <ChevronLeftIcon size={12} color={T.muted} />
            </View>
          ))}
        </View>
      </ScrollView>
      {/* ضباب فوق المحتوى وهو مرجع لورا */}
      <Animated.View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: blurOp }}>
        <BlurView intensity={18} tint={dark ? "dark" : "light"} style={{ flex: 1 }} />
      </Animated.View>
      </Animated.View>
    </View>
  );
}

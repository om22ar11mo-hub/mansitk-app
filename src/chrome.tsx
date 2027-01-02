import React from "react";
import { AccessibilityInfo, Animated, Easing, Image, PanResponder, Pressable, StyleSheet, Text, Vibration, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { T, F } from "./parity";
import { useTheme } from "./theme";
import { MoonIcon, SunIcon } from "./design/Icons";
import { tok } from "./design/tokens";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle as SvgCircle, Defs, LinearGradient as SvgLinearGradient, RadialGradient as SvgRadialGradient, Rect as SvgRect, Stop } from "react-native-svg";
import { Ic } from "./design/FeatherIcon";

const logo = require("../assets/site/logo-white.png");

const img = (src: any) => (typeof src === "string" ? { uri: src } : src);

/** تدرّج ناعم بـSVG (٣ محطات) — الشرايط المتدرّجة كانت بتعمل خطوط أفقية واضحة في الوضع الغامق. */
export function Gradient({ from, to, children, style }: { from: string; to: string; children: React.ReactNode; style?: any }) {
  const mix = (a: string, b: string, t: number) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
  };
  return (
    <View style={style}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="0.55" stopColor={mix(from, to, 0.55)} />
            <Stop offset="1" stopColor={to} />
          </SvgLinearGradient>
        </Defs>
        <SvgRect width="100%" height="100%" fill="url(#bgGrad)" />
      </Svg>
      {children}
    </View>
  );
}

/** بلوم نور ناعم: مركزه تحت الشاشة وطالع لفوق ورا الكروت، من غير أي حدّ ظاهر. */
export function BottomBloom({ color, opacity, cy = "92%", r = "98%" }: { color: string; opacity: number; cy?: string; r?: string }) {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <SvgRadialGradient id={`bloom-${cy}-${r}`} cx="50%" cy={cy} r={r}>
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset="0.28" stopColor={color} stopOpacity={opacity * 0.86} />
          <Stop offset="0.5" stopColor={color} stopOpacity={opacity * 0.55} />
          <Stop offset="0.72" stopColor={color} stopOpacity={opacity * 0.24} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </SvgRadialGradient>
      </Defs>
      <SvgRect width="100%" height="100%" fill={`url(#bloom-${cy}-${r})`} />
    </Svg>
  );
}

/** خلفية الشاشة: نور طالع من تحت + هالة أوسع بتغطي المساحة الفاضية فوق الكروت، بلون الثيم. */
export function ScreenBackdrop() {
  const { C } = useTheme();
  const top = C.dark ? "#08211F" : "#DEC7A2";
  const bottom = C.dark ? "#123B35" : "#FAF3E6";
  const bloomColor = C.dark ? "#4CC0AB" : "#FFFFFF";
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Gradient from={top} to={bottom} style={{ flex: 1 }} />
      {/* النور الأساسي: مرساه تحت الشاشة */}
      <BottomBloom color={bloomColor} opacity={C.dark ? 1 : 1} cy="100%" r="86%" />
      {/* هالة أوسع بترفع النور في المساحة الفاضية بين المواقيت و«يلا نكمّل» */}
      <BottomBloom color={bloomColor} opacity={C.dark ? 0.85 : 1} cy="60%" r="66%" />
    </View>
  );
}

/** ارتفاع الشريط السفلي العايم: الكبسولة (٦٤) + الهامش السفلي (١٢). */
export const NAV_PILL_HEIGHT = 64;
export const NAV_SPACE = NAV_PILL_HEIGHT + 12 + 8;

type HeaderProps = {
  unread?: number;
  topInset?: number;
  onAvatar?: () => void;
  onInstall?: () => void;
  onBell?: () => void;
  onInfo?: () => void;
};


export type TabKey = "home" | "library" | "study" | "reviews" | "chat" | "account";

const TABS: { key: TabKey; label: string; icon: any }[] = [
  { key: "home", label: "الرئيسية", icon: "home" },
  { key: "library", label: "المكتبة", icon: "book-open" },
  { key: "study", label: "ذاكر", icon: "clipboard" },
  { key: "reviews", label: "مراجعات", icon: "film" },
  { key: "chat", label: "الدردشة", icon: "message-circle" },
];

/** .g4-bottomnav — كبسولة فيها ٥ تابات */
export function BottomNav({ active, onChange, bottomInset = 0, onLongPressHome }: { active?: TabKey | null; onChange: (t: TabKey) => void; bottomInset?: number; onLongPressHome?: () => void }) {
  // ألوان البار من التصميم المعتمد، مش من بالِت الصفحات القديم: في الوضع
  // الغامق البار غامق زي الصفحة، وفي الفاتح كريمي — مش كريمي فوق غامق.
  const { themeId, mix, mixText } = useTheme();
  const D = tok(themeId !== "glowDay");
  // البار: نفس لون الهيدر المعتمد (غامق #123C38 / كريمي #FFF9EF) وبيتحرك مع التحويل
  const barBg = mix("headerTop");
  const barInk = mixText("creamText");
  return (
    <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 12, paddingBottom: Math.max(12, bottomInset + 6) }} pointerEvents="box-none">
      <Animated.View
        style={{
          height: 68,
          backgroundColor: barBg,
          borderWidth: 1,
          borderColor: D.line,
          borderRadius: 24,
          paddingHorizontal: 6,
          flexDirection: "row-reverse",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.16,
          shadowRadius: 11,
          elevation: 10,
        }}
      >
        {TABS.map((t) => {
          const on = t.key === active;
          return (
            <Pressable
              key={t.key}
              onPress={() => onChange(t.key)}
              onLongPress={t.key === "home" ? onLongPressHome : undefined}
              delayLongPress={280}
              style={({ pressed }) => ({ flex: 1, alignItems: "center", justifyContent: "center", gap: 4, transform: [{ scale: pressed ? 0.97 : 1 }] })}
            >
              <Ic name={t.icon} size={22} color={on ? D.brick : barInk} style={{ opacity: on ? 1 : 0.88 }} />
              <Text style={{ fontFamily: on ? F.xbold : F.semi, fontSize: 11, lineHeight: 14, color: on ? D.brick : barInk, opacity: on ? 1 : 0.9 }}>{t.label}</Text>
              <View style={{ height: 3, width: on ? 20 : 0, borderRadius: 2, backgroundColor: D.brick }} />
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}

/**
 * درج جانبي زي تليجرام على أندرويد:
 * - مفيش فتح بسحب من حرف الشاشة خالص.
 * - الفتح: ضغطة طويلة على أيقونة الرئيسية في البار السفلي، وبعدها سحب لليسار
 *   وهو لسه ضاغط — الدرج بيتحرك مع الصباع بالظبط.
 * - السيبة: لو عدّى نص المسافة بيفتح، وإلا بيرجع، كله بـspring قصير مش طويل.
 */
export function SideDrawer({
  width,
  items,
  onClose,
  armed,
  onArmedChange,
}: {
  width: number;
  items: { key: string; label: string; icon: string; onPress: () => void }[];
  onClose: () => void;
  armed: boolean;
  onArmedChange: (v: boolean) => void;
}) {
  const x = React.useRef(new Animated.Value(width)).current;
  const [open, setOpen] = React.useState(false);
  const startX = React.useRef(0);

  const snap = (toOpen: boolean) => {
    setOpen(toOpen);
    // spring قصير ومشدود: بيقفل بسرعة من غير تمايل
    Animated.spring(x, {
      toValue: toOpen ? 0 : width,
      useNativeDriver: true,
      friction: 9,
      tension: 160,
      overshootClamping: true,
    }).start();
    if (!toOpen) onClose();
  };

  const pan = React.useMemo(
    () =>
      PanResponder.create({
        // مفيش استجابة غير لما يكون في وضع السحب (بعد الضغطة الطويلة) أو الدرج مفتوح
        onMoveShouldSetPanResponder: (_e, g) => (armed || open) && Math.abs(g.dx) > 4,
        onPanResponderGrant: () => {
          startX.current = open ? 0 : width;
        },
        onPanResponderMove: (_e, g) => {
          const next = Math.min(width, Math.max(0, startX.current + g.dx));
          x.setValue(next);
        },
        onPanResponderRelease: (_e, g) => {
          const moved = startX.current + g.dx;
          const shouldOpen = g.vx < -0.25 ? true : g.vx > 0.25 ? false : moved < width * 0.55;
          onArmedChange(false);
          snap(shouldOpen);
        },
        onPanResponderTerminate: () => {
          onArmedChange(false);
          snap(open);
        },
      }),
    [armed, open, width],
  );

  if (!armed && !open) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none" {...pan.panHandlers}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(20,14,10,0.35)" }]} onPress={() => snap(false)} />
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          right: 0,
          width,
          transform: [{ translateX: x }],
          backgroundColor: "rgba(255,251,244,0.92)",
          borderLeftWidth: 1,
          borderLeftColor: "rgba(255,255,255,0.7)",
          shadowColor: "#000",
          shadowOffset: { width: -8, height: 0 },
          shadowOpacity: 0.18,
          shadowRadius: 18,
          elevation: 16,
          paddingTop: 56,
          paddingHorizontal: 18,
          gap: 6,
        }}
      >
        {items.map((it) => (
          <Pressable
            key={it.key}
            onPress={() => {
              snap(false);
              it.onPress();
            }}
            style={{ flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 12, borderRadius: 14 }}
          >
            <Ic name={it.icon as any} size={19} color={T.teal} />
            <Text style={{ fontFamily: F.xbold, fontSize: 14.5, color: T.ink, textAlign: "right" }}>{it.label}</Text>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}

/** مفتاح فاتح/غامق: الشمس بتتحول قمر كأنه كسوف — القرص بيتغطى بحركة انسيابية. */
export function ThemeSwitch() {
  const { themeId, setTheme } = useTheme();
  const dark = themeId !== "glowDay";
  const startVal = dark ? 1 : 0;
  const startRef = React.useRef(startVal);
  startRef.current = startVal;
  const pan = React.useRef(new Animated.Value(startVal)).current;

  React.useEffect(() => {
    Animated.spring(pan, { toValue: dark ? 1 : 0, useNativeDriver: false, friction: 7, tension: 55 }).start();
  }, [dark, pan]);

  const settle = (dx: number) => {
    const v = Math.min(1, Math.max(0, startRef.current + dx / 44));
    const target = v > 0.5 ? 1 : 0;
    Animated.spring(pan, { toValue: target, useNativeDriver: false, friction: 6, tension: 38 }).start();
    setTheme(target === 1 ? "glow" : "glowDay");
  };

  const responder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 3,
      onPanResponderMove: (_e, g) => {
        pan.setValue(Math.min(1, Math.max(0, startRef.current + g.dx / 44)));
      },
      onPanResponderRelease: (_e, g) => settle(g.dx),
      onPanResponderTerminate: (_e, g) => settle(g.dx),
    }),
  ).current;

  const thumbX = pan.interpolate({ inputRange: [0, 1], outputRange: [0, 26] });
  // القرص: شمس وقمر فوق بعض، واحدة بتختفي والتانية بتظهر في نص الحركة —
  // من غير أي تدرّج لوني بينهم (التدرّج كان بيمرّ بدرجة زيتي/رمادي في النص)
  const sunOpacity = pan.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [1, 1, 0, 0] });
  const moonOpacity = pan.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [0, 0, 1, 1] });
  const shadowX = pan.interpolate({ inputRange: [0, 1], outputRange: [-15, 15] });

  return (
    <View
      {...responder.panHandlers}
      accessibilityLabel="فاتح أو غامق"
      style={{ width: 54, height: 26, borderRadius: 20, backgroundColor: T.card, borderWidth: 1, borderColor: T.border, justifyContent: "center", paddingHorizontal: 2 }}
    >
      <Animated.View style={{ width: 22, height: 22, borderRadius: 11, marginStart: thumbX, alignItems: "center", justifyContent: "center" }}>
        <Animated.View style={{ position: "absolute", width: 16, height: 16, borderRadius: 8, backgroundColor: "#E8A317", opacity: sunOpacity }} />
        <Animated.View style={{ position: "absolute", width: 16, height: 16, borderRadius: 8, backgroundColor: "#F4F1E8", opacity: moonOpacity }} />
        <Animated.View style={{ position: "absolute", width: 16, height: 16, borderRadius: 8, backgroundColor: T.card, opacity: moonOpacity, transform: [{ translateX: shadowX }] }} />
      </Animated.View>
    </View>
  );
}

export function AppHeader({ onAccount, unread = 0 }: { onAccount: () => void; unread?: number }) {
  const insets = useSafeAreaInsets();
  // الهيدر بلون صفحة التصميم، والزرار دايرة بحدّ رفيع — مش مربّع كريمي فوق شريط غامق
  const { themeId } = useTheme();
  const D = tok(themeId !== "glowDay");
  return (
    <View style={{ backgroundColor: D.head, paddingTop: insets.top + 8, paddingBottom: 10, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: D.line }}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
        {/* الأفاتار: مربع كريمي مدوّر شمال + شارة صغيرة */}
        <Pressable onPress={onAccount} accessibilityLabel="حسابي" style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: D.lineStrong, alignItems: "center", justifyContent: "center" }}>
          <Ic name="user" size={17} color={D.ink} />
          {unread > 0 && (
            // الشارة جوه الدايرة: مكانها في الركن الداخلي، مش طالعة برّه الشريط
            <View style={{ position: "absolute", top: -2, left: -2, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: T.brick, alignItems: "center", justifyContent: "center", paddingHorizontal: 3, borderWidth: 1, borderColor: T.tealDeep }}>
              <Text style={{ fontFamily: F.bold, fontSize: 9, color: T.onAccent }}>{unread > 9 ? "9+" : unread}</Text>
            </View>
          )}
        </Pressable>
        {/* مفتاح الليل/النهار: كبسولة كريمية وقرص كبير بيطلع برّاها */}
        <ThemeSwitchBig />
      </View>
    </View>
  );
}

/**
 * مفتاح الليل/النهار — زي الموكاب بالحرف: زرار ٤٤×٤٤ من غير خلفية، جواه أيقونة
 * ٢٢px على شبكة viewBox 24. قرص ممتلئ r=9 عند (12,12) بلون نص الثيم، وقضمة
 * r=7 بلون خلفية الهيدر بتتحرك لوحدها من (30,-6) في الفاتح لـ(16,8) في الغامق
 * على ٧٠٠ms cubic-bezier(.6,0,.25,1). القرص مابيتكبّرش ولا بيلف ولا بيختفي.
 * (مرسومة بـViews مش SVG عشان الـAnimated ما يبقاش معتمد على دعم SVG للحركة.)
 */
const VB = 22 / 24; // بكسل لكل وحدة viewBox

export function ThemeSwitchBig({ color, cut }: { color?: string; cut?: string } = {}) {
  const { themeId, setTheme, anim } = useTheme();
  // القرص بلون النص (كريمي في الغامق، غامق في الفاتح) والقضمة بلون الخلفية —
  // نفس currentColor في الموكاب، فالشمس بتبان على الكريمي والقمر على الغامق.
  const disc = color ?? anim("creamText");
  const biteColor = cut ?? anim("bg");
  const dark = themeId !== "glowDay";
  const t = React.useRef(new Animated.Value(dark ? 1 : 0)).current;

  const last = React.useRef(dark ? 1 : 0);
  React.useEffect(() => {
    const to = dark ? 1 : 0;
    if (last.current === to) return; // مفيش تغيير حقيقي، مفيش حركة
    last.current = to;
    Animated.timing(t, { toValue: to, duration: 700, easing: Easing.bezier(0.6, 0, 0.25, 1), useNativeDriver: false }).start();
  }, [dark, t]);

  // القضمة: في الغامق مركزها (16,8)، وفي الفاتح (30,-6) — الفرق ١٤ وحدة أفقي و-١٤ رأسي
  const biteX = t.interpolate({ inputRange: [0, 1], outputRange: [14 * VB, 0] });
  const biteY = t.interpolate({ inputRange: [0, 1], outputRange: [-14 * VB, 0] });

  return (
    <Pressable
      onPress={() => setTheme(dark ? "glowDay" : "glow")}
      accessibilityRole="switch"
      accessibilityState={{ checked: dark }}
      accessibilityLabel={dark ? "الوضع الغامق — دوس للفاتح" : "الوضع الفاتح — دوس للغامق"}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 999, alignItems: "center", justifyContent: "center", transform: [{ scale: pressed ? 0.97 : 1 }] })}
    >
      <View style={{ width: 22, height: 22 }}>
        {/* القرص r=9 مركزه (12,12) → ١٨ وحدة = ١٦.٥px، يبدأ من ٣ وحدات.
            القضمة محبوسة جوه دايرة القرص (overflow hidden) عشان ما تبانش كرة
            منفصلة لما تطلع برّا في وضع النهار. */}
        <View style={{ position: "absolute", left: 3 * VB, top: 3 * VB, width: 18 * VB, height: 18 * VB, borderRadius: 9 * VB, overflow: "hidden" }}>
          <Animated.View style={{ position: "absolute", left: 0, top: 0, width: 18 * VB, height: 18 * VB, backgroundColor: disc }} />
          <Animated.View
            style={{
              position: "absolute", left: 9 * VB, top: 1 * VB, width: 14 * VB, height: 14 * VB, borderRadius: 7 * VB,
              backgroundColor: biteColor, transform: [{ translateX: biteX }, { translateY: biteY }],
            }}
          />
        </View>
      </View>
    </Pressable>
  );
}

/** شريط علوي ثابت لكل شاشة غير الرئيسية: سهم رجوع + عنوان الشاشة. */
export function ScreenBar({ title, onBack }: { title: string; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingTop: insets.top + 8, paddingBottom: 8 }}>
      <Pressable
        onPress={onBack}
        hitSlop={10}
        accessibilityLabel="رجوع"
        style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: T.border, alignItems: "center", justifyContent: "center" }}
      >
        <Ic name="chevron-right" size={17} color={T.onBg} />
      </Pressable>
      <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.xbold, fontSize: 18, lineHeight: 26, color: T.onBg, textAlign: "right" }}>{title}</Text>
    </View>
  );
}

/**
 * مفتاح الليل/النهار بالشكل اللي في الموكاب بالحرف: كبسولة ٥٤×٢٦ فيها شمس وقمر
 * ومقبض صغير بيتزحلق بينهم. ده اللي Omar طلبه من تسجيله، فالشكل هو المرجع.
 */
export function ThemeSwitchPill() {
  const { themeId, setTheme } = useTheme();
  const dark = themeId !== "glowDay";
  const x = React.useRef(new Animated.Value(dark ? 1 : 0)).current;
  const last = React.useRef(dark ? 1 : 0);
  React.useEffect(() => {
    const to = dark ? 1 : 0;
    if (last.current === to) return;
    last.current = to;
    Animated.timing(x, { toValue: to, duration: 320, easing: Easing.bezier(0.32, 0.72, 0, 1), useNativeDriver: false }).start();
  }, [dark, x]);
  const tx = x.interpolate({ inputRange: [0, 1], outputRange: [0, -26] });
  return (
    <Pressable
      onPress={() => setTheme(dark ? "glowDay" : "glow")}
      accessibilityRole="switch"
      accessibilityState={{ checked: dark }}
      accessibilityLabel={dark ? "الوضع الغامق — دوس للفاتح" : "الوضع الفاتح — دوس للغامق"}
      style={({ pressed }) => ({ width: 54, height: 26, borderRadius: 13, borderWidth: 1, borderColor: dark ? "#0A2622" : tok(false).lineStrong, backgroundColor: dark ? "#0D2F2A" : tok(false).paper2, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 7, opacity: pressed ? 0.85 : 1 })}
    >
      <SunIcon color={dark ? "#8CA098" : "#0D2F2A"} />
      <MoonIcon color={dark ? "#EFE5D2" : "rgba(241,231,211,.72)"} />
      <Animated.View style={{ position: "absolute", top: 2, left: 30, width: 22, height: 20, borderRadius: 10, backgroundColor: dark ? "#0D2F2A" : tok(false).paper3, borderWidth: 1, borderColor: dark ? "rgba(241,231,211,.25)" : tok(false).line, transform: [{ translateX: tx }] }} />
    </Pressable>
  );
}

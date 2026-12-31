import React from "react";
import { Image, Pressable, Text, TextInput, View, ViewStyle, TextStyle, StyleProp } from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";

/**
 * قيم المنصة الحقيقية (design-g4) — مأخوذة من styles.css بتاع www:
 * cream #f6ecdc / card #fbf4e8 / surface #f3e6d2 / teal #1d5557 /
 * brick #a63d22 / ink #2a2018 / ink-soft #6b5a4b / border #ddc9a8.
 * أي شاشة هنا بتتبني من القيم دي بالحرف، مش من اختراع.
 */
export const T = {
  cream: "#F6ECDC",
  card: "#FBF4E8",
  surface: "#F3E6D2",
  surface2: "#EDDEC6",
  teal: "#1D5557",
  tealDeep: "#164244",
  brick: "#A63D22",
  brickSoft: "#C05A3A",
  ink: "#2A2018",
  inkSoft: "#6B5A4B",
  border: "#DDC9A8",
  inputBorder: "#D9C5A4",
  chip: "#F0E2CD",
  ghost: "#EFE3CD",
  onBrick: "#FFF6EA",
  creamText: "#F7F1E6",
  gold: "#C9A227",
  red: "#D63A2F",
  headerTop: "#1F5B5D",
  headerBottom: "#17494B",
  duaBg: "#FBF7EE",
  duaBorder: "#E3D8C3",
  iconBox: "#E8DDC9",
  headerBtn: "#FFFAF1",
  placeholder: "#8B7A68",
  softInk: "#4A3626",
};

/**
 * تبديل الثيم فعليًا: كل الشاشات بتقرا `T` مباشرة، فبدل ما نغيّر كل مكوّن
 * بنكتب قيم اللوحة الجديدة جوه نفس الكائن. وبما إن الشل بيرندر تاني عند
 * تغيير الثيم، كل الشاشات بتاخد الألوان الجديدة.
 */
export function applyTheme(p: {
  bg: string; surface: string; card: string; ink: string; muted: string; line: string;
  accent: string; accentSoft: string; onAccent: string;
  brick: string; brickSoft: string; headerTop: string; headerBottom: string;
  tealDeep: string; gold: string; red: string; creamText: string; dark: boolean;
}) {
  T.cream = p.bg;
  T.card = p.card;
  T.surface = p.surface;
  T.surface2 = p.accentSoft;
  T.teal = p.accent;
  T.tealDeep = p.tealDeep;
  T.brick = p.brick;
  T.brickSoft = p.brickSoft;
  T.ink = p.ink;
  T.inkSoft = p.muted;
  T.border = p.line;
  T.inputBorder = p.line;
  T.chip = p.accentSoft;
  T.ghost = p.accentSoft;
  T.onBrick = p.onAccent;
  T.creamText = p.creamText;
  T.gold = p.gold;
  T.red = p.red;
  T.headerTop = p.headerTop;
  T.headerBottom = p.headerBottom;
  T.duaBg = p.card;
  T.duaBorder = p.line;
  T.iconBox = p.accentSoft;
  T.headerBtn = p.onAccent;
  T.placeholder = p.muted;
  T.softInk = p.muted;
}

export const F = {
  body: "Cairo_400Regular",
  semi: "Cairo_600SemiBold",
  bold: "Cairo_700Bold",
  xbold: "Cairo_800ExtraBold",
  display: "Lalezar_400Regular",
};

export const shadowCard: ViewStyle = {
  shadowColor: "#2A2018",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.09,
  shadowRadius: 8,
  elevation: 3,
};
export const shadowBtn: ViewStyle = {
  shadowColor: "#A63D22",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.22,
  shadowRadius: 5,
  elevation: 3,
};

/** .g4-card — cream-2 + 16 + ظل خفيف */
/**
 * كارت المنصة بقى سطح زجاجي حقيقي: blur خلفي + طبقة شفافة + حد رقيق + ظل ناعم.
 * `blur={false}` للكروت اللي بتتكرر بالعشرات جوه القوايم (أداء).
 */
export function Card({
  children,
  style,
  blur = true,
  intensity = 45,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  blur?: boolean;
  intensity?: number;
}) {
  const radius = 18;
  if (!blur) {
    return (
      <View style={[{ backgroundColor: "rgba(255,255,255,0.45)", borderRadius: radius, borderWidth: 1, borderColor: "rgba(255,255,255,0.45)" }, shadowCard, style]}>
        {children}
      </View>
    );
  }
  return (
    <View style={[{ borderRadius: radius }, shadowCard, style]}>
      <BlurView
        intensity={intensity}
        tint="light"
        experimentalBlurMethod="dimezisBlurView"
        style={{
          borderRadius: radius,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.45)",
          backgroundColor: "rgba(255,255,255,0.28)",
        }}
      >
        {children}
      </BlurView>
    </View>
  );
}

/** .g4-title — Lalezar */
export function Title({ children, size = 24, style }: { children: React.ReactNode; size?: number; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ fontFamily: F.display, fontSize: size, lineHeight: size * 1.45, color: T.ink, textAlign: "right" }, style]}>{children}</Text>;
}

/** .g4-small */
export function Small({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ fontFamily: F.body, fontSize: 12.5, lineHeight: 22, color: T.inkSoft, textAlign: "right" }, style]}>{children}</Text>;
}

/** .g4-btn / --ghost */
export function Btn({
  label,
  onPress,
  kind = "brick",
  size = 14,
  icon,
  style,
  disabled,
}: {
  label: string;
  onPress?: () => void;
  kind?: "brick" | "ghost" | "soft" | "danger";
  size?: number;
  icon?: keyof typeof Feather.glyphMap;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const bg = kind === "brick" ? T.brick : kind === "ghost" ? T.ghost : kind === "danger" ? T.brick : T.surface2;
  const fg = kind === "brick" || kind === "danger" ? T.onBrick : T.softInk;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          backgroundColor: bg,
          borderRadius: 12,
          minHeight: 46,
          paddingVertical: 11,
          paddingHorizontal: 18,
          flexDirection: "row-reverse",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.6 : 1,
        },
        kind === "brick" ? shadowBtn : null,
        style,
      ]}
    >
      {!!icon && <Feather name={icon} size={size + 1} color={fg} />}
      <Text style={{ fontFamily: F.xbold, fontSize: size, color: fg }}>{label}</Text>
    </Pressable>
  );
}

/** .g4-chip / --on / --ghost */
export function Chip({ label, on, ghost, onPress }: { label: string; on?: boolean; ghost?: boolean; onPress?: () => void }) {
  const bg = on ? T.brick : ghost ? "transparent" : T.chip;
  const fg = on ? T.onBrick : ghost ? T.brick : T.softInk;
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: bg,
        borderRadius: 999,
        paddingVertical: 7,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: ghost ? T.brick : on ? T.brick : "rgba(42,32,24,0.10)",
      }}
    >
      <Text style={{ fontFamily: on || ghost ? F.xbold : F.bold, fontSize: 13, color: fg }}>{label}</Text>
    </Pressable>
  );
}

/** خانة البحث بالحرف: 48px، radius 12، ظل سفلي */
export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <View
      style={{
        height: 48,
        borderRadius: 12,
        backgroundColor: T.card,
        flexDirection: "row-reverse",
        alignItems: "center",
        paddingRight: 12,
        paddingLeft: 12,
        shadowColor: "#2A2018",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 0,
        elevation: 2,
      }}
    >
      <Feather name="search" size={16} color={T.inkSoft} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={T.placeholder}
        style={{ flex: 1, fontFamily: F.semi, fontSize: 14, color: T.ink, textAlign: "right", paddingVertical: 0, marginRight: 8 }}
      />
    </View>
  );
}

/** select بتاع المنصة: h-9، border input، radius 6 */
export function SelectBox({ value, onPress }: { value: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        height: 36,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: T.inputBorder,
        paddingHorizontal: 12,
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 6,
      }}
    >
      <Text numberOfLines={1} style={{ fontFamily: F.semi, fontSize: 13, color: T.ink, flexShrink: 1, textAlign: "right" }}>
        {value}
      </Text>
      <Feather name="chevron-down" size={14} color={T.inkSoft} />
    </Pressable>
  );
}

/** سطر عنوان قسم + لينك على الشمال */
export function SectionHead({ title, action, onPress, style }: { title: string; action?: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, style]}>
      <Title size={22}>{title}</Title>
      {!!action && (
        <Pressable onPress={onPress} hitSlop={8}>
          <Text style={{ fontFamily: F.bold, fontSize: 12.5, color: T.brick }}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export type NoticeData = {
  variant?: "file" | "announcement";
  tag: string;
  time: string;
  title: string;
  subject?: string;
};

/** شريط الإعلان اللي فوق كل صفحة — نسختين: ملف جديد (أيقونة) / إعلان مهم (جرس) */
export function NoticeBanner({
  variant = "file",
  tag = "ملف جديد",
  time = "منصتك · دلوقتي",
  title,
  subject,
  onPress,
  onClose,
}: {
  variant?: "file" | "announcement";
  tag?: string;
  time?: string;
  title: string;
  subject?: string;
  onPress?: () => void;
  onClose?: () => void;
}) {
  return (
    <View style={{ flexDirection: "row-reverse", alignItems: "flex-start", gap: 12 }}>
      <Pressable onPress={onPress} style={{ flex: 1, flexDirection: "row-reverse", alignItems: "flex-start", gap: 12 }}>
        {variant === "file" && (
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
            <Feather name="volume-2" size={18} color={T.onBrick} />
          </View>
        )}
        {variant === "announcement" && (
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
            <Feather name="bell" size={22} color={T.onBrick} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
            <View style={{ borderRadius: 999, backgroundColor: "rgba(166,61,34,0.15)", paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 10, color: T.brick }}>{tag}</Text>
            </View>
            <Text style={{ fontFamily: F.body, fontSize: 10, color: T.inkSoft }}>{time}</Text>
          </View>
          <Text numberOfLines={2} style={{ fontFamily: F.xbold, fontSize: 14, lineHeight: 21, color: T.ink, textAlign: "right", marginTop: 4 }}>
            {title}
          </Text>
          {!!subject && (
            <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right" }}>
              {subject}
            </Text>
          )}
        </View>
      </Pressable>
      <Pressable onPress={onClose} hitSlop={8} style={{ padding: 4 }}>
        <Feather name="x" size={16} color={T.inkSoft} />
      </Pressable>
    </View>
  );
}

/** كارت مربع بإيموجي — 114px */
export function Tile({ emoji, icon, label, onPress }: { emoji?: string; icon?: string; label: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        { flex: 1, minHeight: 114, backgroundColor: T.card, borderRadius: 16, alignItems: "center", justifyContent: "center", gap: 8, padding: 14 },
        shadowCard,
      ]}
    >
      {icon ? (
        <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
          <Feather name={icon as any} size={24} color={T.onBrick} />
        </View>
      ) : (
        <Text style={{ fontSize: 34, lineHeight: 40 }}>{emoji}</Text>
      )}
      <Text style={{ fontFamily: F.xbold, fontSize: 17, color: T.ink, textAlign: "center" }}>{label}</Text>
    </Pressable>
  );
}

/** دايرة سريعة — 56px + ليبل */
export function Quick({ emoji, icon, label, onPress }: { emoji?: string; icon?: string; label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: "center", gap: 6 }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: T.card,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#2A2018",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        {icon ? <Feather name={icon as any} size={22} color={T.brick} /> : <Text style={{ fontSize: 26, lineHeight: 30 }}>{emoji}</Text>}
      </View>
      <Text style={{ fontFamily: F.bold, fontSize: 11.5, lineHeight: 15, color: T.softInk, textAlign: "center" }}>{label}</Text>
    </Pressable>
  );
}

/** الكارت الكبير بتاع «كمّل من مكانك» */
export function HeroCard({
  kicker,
  title,
  meta,
  cta,
  onPress,
  plant,
}: {
  kicker: string;
  title: string;
  meta: string;
  cta: string;
  onPress?: () => void;
  plant?: any;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          borderRadius: 16,
          padding: 20,
          backgroundColor: T.teal,
          flexDirection: "row-reverse",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          overflow: "hidden",
        },
        { shadowColor: "#164244", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 5 },
      ]}
    >
      <View style={{ flex: 1, alignItems: "flex-end" }}>
        <Text style={{ fontFamily: F.bold, fontSize: 11.5, color: "rgba(247,241,230,0.7)", textAlign: "right" }}>{kicker}</Text>
        <Text numberOfLines={2} style={{ fontFamily: F.xbold, fontSize: 22, lineHeight: 30, color: "#FFFFFF", textAlign: "right", marginTop: 4 }}>
          {title}
        </Text>
        <Text style={{ fontFamily: F.semi, fontSize: 11.5, color: "rgba(223,216,201,0.85)", textAlign: "right", marginTop: 6 }}>{meta}</Text>
        <View style={{ marginTop: 16, alignSelf: "flex-start" }}>
          <View style={{ backgroundColor: T.brick, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 18, flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
            <Feather name="book-open" size={15} color={T.onBrick} />
            <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.onBrick }}>{cta}</Text>
          </View>
        </View>
      </View>
      {!!plant && <Image source={plant} style={{ width: 100, height: 100, marginBottom: 4 }} resizeMode="contain" />}
    </Pressable>
  );
}

/** صف كتاب في «أحدث الكتب» */
export function BookRow({ title, subject, onPress }: { title: string; subject: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[{ flexDirection: "row-reverse", alignItems: "center", gap: 12, padding: 12, backgroundColor: T.card, borderRadius: 16 }, shadowCard]}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: T.iconBox, alignItems: "center", justifyContent: "center" }}>
        <Feather name="book-open" size={18} color={T.teal} />
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={2} style={{ fontFamily: F.bold, fontSize: 13.5, lineHeight: 19, color: T.ink, textAlign: "right" }}>{title}</Text>
        <Small>{subject}</Small>
      </View>
    </Pressable>
  );
}

/** كارت مدرس */
export function TeacherCard({ name, subject, initial, onPress }: { name: string; subject: string; initial: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[{ flex: 1, alignItems: "center", gap: 6, padding: 12, backgroundColor: T.card, borderRadius: 16 }, shadowCard]}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: T.iconBox, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontFamily: F.bold, fontSize: 18, color: T.teal }}>{initial}</Text>
      </View>
      <Text numberOfLines={2} style={{ fontFamily: F.bold, fontSize: 12, lineHeight: 17, color: T.ink, textAlign: "center" }}>{name}</Text>
      <Small style={{ textAlign: "center", lineHeight: 16 }}>{subject}</Small>
    </Pressable>
  );
}

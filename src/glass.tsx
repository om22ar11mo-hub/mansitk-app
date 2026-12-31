import React, { useRef } from "react";
import { Animated, Easing, Pressable, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { T, F } from "./parity";

/**
 * لغة التصميم الزجاجية (glass) — مأخوذة من الفيديوهين اللي عمر بعتهم:
 * أسطح شبه شفافة، حدود رقيقة فاتحة، ظل ناعم، وزوايا كبيرة.
 * الحركة كلها spring حقيقي (Animated.spring) مش linear.
 */

export const GLASS = {
  radius: 22,
  radiusLg: 26,
  border: "rgba(255,255,255,0.45)",
  borderDark: "rgba(255,255,255,0.16)",
  shadow: {
    shadowColor: "#2A2018",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
};

/** سطح زجاجي: طبقة شفافة + حد ١px + ظل ناعم. */
export function GlassSurface({
  children,
  style,
  dark = false,
  padding = 16,
}: {
  children: React.ReactNode;
  style?: any;
  dark?: boolean;
  padding?: number;
}) {
  return (
    <View style={[{ borderRadius: GLASS.radius }, GLASS.shadow, style]}>
      <BlurView
        intensity={dark ? 42 : 55}
        tint={dark ? "dark" : "light"}
        experimentalBlurMethod="dimezisBlurView"
        style={{
          borderRadius: GLASS.radius,
          padding,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: dark ? GLASS.borderDark : GLASS.border,
          backgroundColor: dark ? "rgba(14,22,24,0.35)" : "rgba(255,255,255,0.30)",
        }}
      >
        {children}
      </BlurView>
    </View>
  );
}

/** أي عنصر بيتداس عليه: تصغير بسيط + لمعة خفيفة، بـspring. */
export function PressScale({
  children,
  onPress,
  style,
  disabled,
  scaleTo = 0.96,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
  disabled?: boolean;
  scaleTo?: number;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  const spring = (v: Animated.Value, to: number) =>
    Animated.spring(v, { toValue: to, useNativeDriver: true, friction: 6, tension: 140 }).start();

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        spring(scale, scaleTo);
        spring(glow, 1);
      }}
      onPressOut={() => {
        spring(scale, 1);
        spring(glow, 0);
      }}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>
        {children}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: GLASS.radius,
            backgroundColor: "#FFFFFF",
            opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0, 0.14] }),
          }}
        />
      </Animated.View>
    </Pressable>
  );
}

/**
 * مفتاح Light/Dark الزجاجي — زي فيديو ١ بالحرف:
 * حبة زجاجية، مقبض بينزلق بـspring، والأيقونة جوّاه بتبدّل شمس/قمر،
 * والخلفية بتتبدّل تدريجيًا مع حركة المقبض.
 */
export function GlassThemeSwitch({
  dark,
  onChange,
  width = 132,
}: {
  dark: boolean;
  onChange: (next: boolean) => void;
  width?: number;
}) {
  const pos = useRef(new Animated.Value(dark ? 1 : 0)).current;
  const [isDark, setIsDark] = React.useState(dark);

  React.useEffect(() => {
    setIsDark(dark);
    Animated.spring(pos, { toValue: dark ? 1 : 0, useNativeDriver: true, friction: 7, tension: 90 }).start();
  }, [dark]);

  const h = 44;
  const knob = h - 8;
  const travel = width - knob - 8;

  const translateX = pos.interpolate({ inputRange: [0, 1], outputRange: [0, travel] });
  const sunOpacity = pos.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] });
  const moonOpacity = pos.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0, 1] });
  const sunScale = pos.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] });
  const moonScale = pos.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });

  return (
    <Pressable
      onPress={() => {
        const next = !isDark;
        setIsDark(next);
        onChange(next);
      }}
      style={{
        width,
        height: h,
        borderRadius: 999,
        padding: 4,
        backgroundColor: isDark ? "rgba(12,20,22,0.55)" : "rgba(255,255,255,0.5)",
        borderWidth: 1,
        borderColor: isDark ? GLASS.borderDark : GLASS.border,
        justifyContent: "center",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 11, color: isDark ? "rgba(255,255,255,0.45)" : T.inkSoft }}>فاتح</Text>
        <Text style={{ fontFamily: F.bold, fontSize: 11, color: isDark ? "#EAF3F1" : "rgba(42,32,24,0.35)" }}>غامق</Text>
      </View>

      <Animated.View
        style={{
          position: "absolute",
          top: 4,
          left: 4,
          width: knob,
          height: knob,
          borderRadius: 999,
          transform: [{ translateX }],
          backgroundColor: isDark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.92)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.6)",
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.22,
          shadowRadius: 8,
          elevation: 5,
        }}
      >
        <Animated.View style={{ position: "absolute", opacity: sunOpacity, transform: [{ scale: sunScale }] }}>
          <Feather name="sun" size={16} color="#B8860B" />
        </Animated.View>
        <Animated.View style={{ position: "absolute", opacity: moonOpacity, transform: [{ scale: moonScale }] }}>
          <Feather name="moon" size={16} color="#EAF3F1" />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

/**
 * بانل زجاجي بيتفتح ويتقفل بحركة spring (زي فيديو ٢): بيرتفع بالمحتوى،
 * وبيلف شوية مع الفتح. المحتوى بيظهر بتدريج.
 */
export function GlassPanel({
  open,
  header,
  children,
  dark = false,
}: {
  open: boolean;
  header: React.ReactNode;
  children: React.ReactNode;
  dark?: boolean;
}) {
  const t = useRef(new Animated.Value(open ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.spring(t, {
      toValue: open ? 1 : 0,
      useNativeDriver: false,
      friction: 8,
      tension: 70,
    }).start();
  }, [open]);

  const opacity = t.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 0, 1] });
  const scale = t.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] });
  const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ["-1.2deg", "0deg"] });

  return (
    <View>
      {header}
      <Animated.View style={{ opacity, transform: [{ scale }, { rotate }] }}>
        <GlassSurface dark={dark}>{children}</GlassSurface>
      </Animated.View>
    </View>
  );
}

import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { T } from "../parity";
import { useTheme } from "../theme";

/** نبضة بطيئة رايحة جاية. بتقف لو الطالب مقلل الحركة من إعدادات الموبايل. */
function useBreath(ms: number) {
  const v = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setStill);
  }, []);
  useEffect(() => {
    if (still) return;
    const half = (toValue: number) =>
      Animated.timing(v, { toValue, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    loop.start();
    return () => loop.stop();
  }, [still, ms]);
  return v;
}

function Light({ id, color, cx, cy, r, opacity }: { id: string; color: string; cx: string; cy: string; r: string; opacity: number }) {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={id} cx={cx} cy={cy} r={r} fx={cx} fy={cy} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset="0.55" stopColor={color} stopOpacity={opacity * 0.35} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** خلفية الشاشة: تيل غامق من فوق وتوهج أزرق/تيل طالع من تحت — بتتبدّل مع الثيم. */
export function GlowBackground() {
  const { C } = useTheme();
  const dark = C.dark;
  const base = dark ? "#0E312D" : "#F6ECDC";
  const blue = dark ? "#2E6FCC" : "#A9C9EE";
  const teal = dark ? "#2C7A6E" : "#C3DCD3";
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: base }]} pointerEvents="none">
      <Light id="low" color={blue} cx="2%" cy="104%" r="95%" opacity={dark ? 0.9 : 0.75} />
      <Light id="side" color={teal} cx="62%" cy="120%" r="72%" opacity={dark ? 0.55 : 0.6} />
    </View>
  );
}

/** هالة بتتنفس ورا الزرار الأساسي. */
export function Halo({ children, style, radius = 14 }: { children: React.ReactNode; style?: any; radius?: number }) {
  const v = useBreath(3000);
  return (
    <View style={style}>
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute", top: -5, left: -5, right: -5, bottom: -5,
          borderRadius: radius + 5,
          backgroundColor: T.brick,
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.3] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1.03] }) }],
        }}
      />
      {children}
    </View>
  );
}

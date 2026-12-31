import React, { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import Svg, { G, Path } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const INK = "#2B2622";
const LEAF = "#C4553B";

// المسارات الأربعة من لوجو «منصتك» المرسوم بإيد (mansitk-icon-1024.svg)
// من غير فلاتر الـSVG اللي react-native-svg مش بيدعمها.
// الأطوال محسوبة من المسار نفسه، عشان القلم يرسم بالسرعة الحقيقية للخط.
const GROUND = {
  d: "M 292 700 C 352 678 412 714 476 694 C 540 674 600 708 668 686 C 706 674 736 682 752 694",
  len: 467,
  width: 19.5,
};
const STEM = {
  d: "M 512 700 C 506 650 518 604 508 556 C 502 524 510 500 514 478",
  len: 223,
  width: 23.4,
};
const LEAF_LEFT = {
  d: "M 512 574 C 452 578 400 540 384 480 C 444 460 500 500 512 574 Z",
  len: 355,
  width: 19.5,
  fillMax: 0.22,
};
const LEAF_RIGHT = {
  d: "M 514 526 C 580 520 640 470 656 398 C 578 386 522 438 514 526 Z",
  len: 422,
  width: 19.5,
  fillMax: 1,
};

export default function SeedlingMark({
  width,
  height,
  onDone,
}: {
  width: number;
  height: number;
  onDone?: () => void;
}) {
  const ground = useRef(new Animated.Value(GROUND.len)).current;
  const stem = useRef(new Animated.Value(STEM.len)).current;
  const left = useRef(new Animated.Value(LEAF_LEFT.len)).current;
  const right = useRef(new Animated.Value(LEAF_RIGHT.len)).current;
  const leftFill = useRef(new Animated.Value(0)).current;
  const rightFill = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const draw = (v: Animated.Value, duration: number, delay: number) =>
      Animated.timing(v, {
        toValue: 0,
        duration,
        delay,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false, // خصائص SVG مالهاش native driver
      });

    Animated.parallel([
      draw(ground, 320, 0),
      draw(stem, 300, 280),
      draw(left, 380, 540),
      draw(right, 380, 860),
      // اللون بيتشخبط جوه الأشكال بعد ما الحدود تترسم
      Animated.timing(leftFill, { toValue: 1, duration: 280, delay: 1120, useNativeDriver: false }),
      Animated.timing(rightFill, { toValue: 1, duration: 280, delay: 1200, useNativeDriver: false }),
    ]).start(({ finished }) => {
      if (finished) onDone?.();
    });
  }, []);

  const dash = (v: Animated.Value, len: number) => ({
    strokeDasharray: [len, len],
    strokeDashoffset: v,
  });

  return (
    <Svg width={width} height={height} viewBox="157 261 710 473">
      <G transform="translate(-271,-326) scale(1.5)">
        <G strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* اللون الأول، والحدود بتترسم فوقه */}
          <AnimatedPath d={LEAF_LEFT.d} fill={LEAF} fillOpacity={leftFill.interpolate({ inputRange: [0, 1], outputRange: [0, LEAF_LEFT.fillMax] })} stroke="none" />
          <AnimatedPath d={LEAF_RIGHT.d} fill={LEAF} fillOpacity={rightFill} stroke="none" />

          <AnimatedPath d={GROUND.d} stroke={INK} strokeWidth={GROUND.width} {...dash(ground, GROUND.len)} />
          <AnimatedPath d={STEM.d} stroke={INK} strokeWidth={STEM.width} {...dash(stem, STEM.len)} />
          <AnimatedPath d={LEAF_LEFT.d} stroke={INK} strokeWidth={LEAF_LEFT.width} {...dash(left, LEAF_LEFT.len)} />
          {/* الورقة اليمين في الملف الأصلي من غير حدود — هنا بنرسمها زي التانية
              عشان عمر طلب «الورقتين بحدودهم» */}
          <AnimatedPath d={LEAF_RIGHT.d} stroke={INK} strokeWidth={LEAF_RIGHT.width} {...dash(right, LEAF_RIGHT.len)} />
        </G>
      </G>
    </Svg>
  );
}

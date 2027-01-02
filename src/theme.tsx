import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";
import { mixColor } from "./design/oklab";
import * as SecureStore from "expo-secure-store";
import { applyTheme } from "./parity";

/**
 * لوحة المنصة الحقيقية (design-g4) — نفس القيم بالكود اللي على www:
 * cream #f6ecdc / cream-2 #f8f1e2 / card #fbf4e8 / teal #1d5557 /
 * brick #a63d22 / ink #2a2018 / ink-soft #6b5a4b / border #ddc9a8.
 */
export type Palette = {
  bg: string; surface: string; card: string; ink: string; muted: string; line: string;
  accent: string; accentSoft: string; accentLine: string; onAccent: string;
  brick: string; brickSoft: string;
  headerTop: string; headerBottom: string; tealDeep: string; gold: string; red: string;
  creamText: string;
  dark: boolean;
};

export type PaletteAlias = Palette & { teal: string; tealSoft: string; paper: string };

const build = (p: Palette): PaletteAlias => ({
  ...p,
  teal: p.accent,
  tealSoft: p.accentSoft,
  paper: p.bg,
});

export const PALETTES: { id: string; label: string; dot: string; palette: PaletteAlias }[] = [
  {
    id: "glow",
    label: "توهج — غامق",
    dot: "#A63D22",
    palette: build({
      bg: "#0E312E", surface: "#F6ECDC", card: "#F6ECDC",
      ink: "#2A2018", muted: "#75665A", line: "#2A20181F",
      accent: "#A63D22", accentSoft: "#F3E3D3", accentLine: "#DDC9A8", onAccent: "#FFF6EA",
      brick: "#A63D22", brickSoft: "#F3E3D3",
      headerTop: "#123C38", headerBottom: "#123C38", tealDeep: "#123C38",
      gold: "#E08A5A", red: "#A63D22", creamText: "#F6ECDC",
      dark: true,
    }),
  },
  {
    id: "glowDay",
    label: "توهج — فاتح",
    dot: "#1D5557",
    palette: build({
      bg: "#F6ECDC", surface: "#FFF9EF", card: "#FFF9EF",
      ink: "#2A2018", muted: "#75665A", line: "#2A20181F",
      accent: "#A63D22", accentSoft: "#F0E2CD", accentLine: "#DDC9A8", onAccent: "#FFF6EA",
      brick: "#A63D22", brickSoft: "#F3E3D3",
      headerTop: "#FFF9EF", headerBottom: "#FFF9EF", tealDeep: "#1D5557",
      gold: "#E08A5A", red: "#A63D22", creamText: "#2A2018",
      dark: false,
    }),
  },
];

export const radius = { card: 16, chip: 999, button: 12, pill: 999 };

const KEY = "mansitk_theme";

type Ctx = {
  C: PaletteAlias;
  themeId: string;
  setTheme: (id: string) => void;
  /** ٠ → ١ على ٧٠٠ms cubic-bezier(.6,0,.25,1): كل سطح بيتحرك بنفس المنحنى */
  prog: Animated.Value;
  /** لون متحرك بين الثيم القديم والجديد — بيستخدم للخلفيات والنصوص والكروت والبار */
  anim: (key: keyof PaletteAlias) => any;
  /** لون محسوب في Oklab على ٧٠٠ms (الأسطح: خلفية، كروت، بار) */
  mix: (key: keyof PaletteAlias) => string;
  /** نفس الشيء بس على ٢٠٠ms — للنصوص والأيقونات عشان ما تبقاش فاتحة على فاتح */
  mixText: (key: keyof PaletteAlias) => string;
};

const EASE = Easing.bezier(0.6, 0, 0.25, 1);
export const FLIP_MS = 700;
const ThemeContext = createContext<Ctx>({
  C: PALETTES[0].palette,
  themeId: "glow",
  setTheme: () => {},
  prog: new Animated.Value(1),
  anim: () => PALETTES[0].palette.bg,
  mix: (key) => String(PALETTES[0].palette[key]),
  mixText: (key) => String(PALETTES[0].palette[key]),
});

export function ThemeProvider({ children, initialThemeId }: { children: React.ReactNode; initialThemeId?: string }) {
  const [themeId, setThemeId] = useState(initialThemeId ?? "glow");
  const prevId = useRef(themeId);
  const prog = useRef(new Animated.Value(1)).current;
  const reduce = useRef(false);
  // قيم اللحظة الحالية للتحويل — بنحسب منها ألوان Oklab كل فريم
  const [pv, setPv] = useState(1);
  useEffect(() => {
    const id = prog.addListener(({ value }) => setPv(value));
    return () => prog.removeListener(id);
  }, [prog]);

  useEffect(() => {
    // احترام إعداد تقليل الحركة: التحويل بيبقى فوري
    AccessibilityInfo.isReduceMotionEnabled?.().then((v) => {
      reduce.current = !!v;
    }).catch(() => {});
  }, []);

  useEffect(() => {
    SecureStore.getItemAsync(KEY).then((saved) => {
      if (saved && PALETTES.some((p) => p.id === saved)) setThemeId(saved);
    });
  }, []);

  // تطبيق الألوان على الكائن المشترك اللي كل الشاشات بتقرا منه
  const palette = PALETTES.find((p) => p.id === themeId)?.palette ?? PALETTES[0].palette;
  applyTheme(palette);

  const paletteOf = (id: string) => (PALETTES.find((p) => p.id === id)?.palette ?? PALETTES[0].palette);

  const value = useMemo<Ctx>(() => {
    const from = paletteOf(prevId.current);
    const to = paletteOf(themeId);
    return {
      C: to,
      themeId,
      prog,
      anim: (key: keyof PaletteAlias) =>
        prog.interpolate({ inputRange: [0, 1], outputRange: [String(from[key]), String(to[key])] }),
      mix: (key: keyof PaletteAlias) => mixColor(String(from[key]), String(to[key]), pv),
      // النص بيخلص تحويله في أول ٢٠٠ms من الـ٧٠٠
      mixText: (key: keyof PaletteAlias) => mixColor(String(from[key]), String(to[key]), Math.min(1, pv * (700 / 200))),
      setTheme: (id: string) => {
        if (id === themeId) return;
        prevId.current = themeId;
        setThemeId(id);
        void SecureStore.setItemAsync(KEY, id);
        if (reduce.current) {
          prog.setValue(1);
          return;
        }
        prog.setValue(0);
        Animated.timing(prog, { toValue: 1, duration: FLIP_MS, easing: EASE, useNativeDriver: false }).start();
      },
    };
  }, [themeId, prog, pv]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

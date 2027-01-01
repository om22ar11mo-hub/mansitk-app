import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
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

type Ctx = { C: PaletteAlias; themeId: string; setTheme: (id: string) => void };
const ThemeContext = createContext<Ctx>({ C: PALETTES[0].palette, themeId: "glow", setTheme: () => {} });

export function ThemeProvider({ children, initialThemeId }: { children: React.ReactNode; initialThemeId?: string }) {
  const [themeId, setThemeId] = useState(initialThemeId ?? "glow");

  useEffect(() => {
    SecureStore.getItemAsync(KEY).then((saved) => {
      if (saved && PALETTES.some((p) => p.id === saved)) setThemeId(saved);
    });
  }, []);

  // تطبيق الألوان على الكائن المشترك اللي كل الشاشات بتقرا منه
  const palette = PALETTES.find((p) => p.id === themeId)?.palette ?? PALETTES[0].palette;
  applyTheme(palette);

  const value = useMemo<Ctx>(
    () => ({
      C: PALETTES.find((p) => p.id === themeId)?.palette ?? PALETTES[0].palette,
      themeId,
      setTheme: (id) => {
        setThemeId(id);
        void SecureStore.setItemAsync(KEY, id);
      },
    }),
    [themeId],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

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
    label: "توهج",
    dot: "#F2C14E",
    palette: build({
      bg: "#0A1026", surface: "#141C38", card: "#141C38",
      ink: "#F4F1E8", muted: "#A3ADC8", line: "#2A355C",
      accent: "#7FB2FF", accentSoft: "#1A2647", accentLine: "#2C3C6B", onAccent: "#1B1403",
      brick: "#F2C14E", brickSoft: "#2E2716",
      headerTop: "#121B3A", headerBottom: "#0A1026", tealDeep: "#0D1A3D",
      gold: "#F2C14E", red: "#FF6B5E", creamText: "#F4F1E8",
      dark: true,
    }),
  },
  {
    id: "paper",
    label: "المنصة",
    dot: "#1D5557",
    palette: build({
      bg: "#F6ECDC", surface: "#F8F1E2", card: "#FBF4E8",
      ink: "#2A2018", muted: "#6B5A4B", line: "#DDC9A8",
      accent: "#1D5557", accentSoft: "#E3EDEA", accentLine: "#C7DAD6", onAccent: "#FFF6EA",
      brick: "#A63D22", brickSoft: "#F0DED6",
      headerTop: "#1F5B5D", headerBottom: "#17494B", tealDeep: "#164244",
      gold: "#C9A227", red: "#D63A2F", creamText: "#F7F1E6",
      dark: false,
    }),
  },
  {
    id: "night",
    label: "ليلي",
    dot: "#7FD1C4",
    palette: build({
      bg: "#0E1524", surface: "#1B2334", card: "#1B2334",
      ink: "#F3EFE6", muted: "#9AA4BA", line: "#2A314D",
      accent: "#7FD1C4", accentSoft: "#16302E", accentLine: "#25423E", onAccent: "#08201E",
      brick: "#E08A6E", brickSoft: "#2A1D18",
      headerTop: "#141F33", headerBottom: "#0B1220", tealDeep: "#0A2A2A",
      gold: "#E5C15A", red: "#E2604F", creamText: "#F3EFE6",
      dark: true,
    }),
  },
  {
    id: "green",
    label: "أخضر",
    dot: "#6FD0A8",
    palette: build({
      bg: "#06130F", surface: "#13251F", card: "#13251F",
      ink: "#EAF3EE", muted: "#93A89E", line: "#344637",
      accent: "#6FD0A8", accentSoft: "#12302A", accentLine: "#2A4A3E", onAccent: "#04140E",
      brick: "#D98E6A", brickSoft: "#241A14",
      headerTop: "#0E2A24", headerBottom: "#071A15", tealDeep: "#0B2B26",
      gold: "#D8B74A", red: "#DE6B54", creamText: "#EAF3EE",
      dark: true,
    }),
  },
  {
    id: "pink",
    label: "بينك",
    dot: "#C2417F",
    palette: build({
      bg: "#FFF3F7", surface: "#FFF0F6", card: "#FFFFFF",
      ink: "#33202A", muted: "#8E7280", line: "#F2D9E4",
      accent: "#C2417F", accentSoft: "#FBE0EC", accentLine: "#F3C9DC", onAccent: "#FFFFFF",
      brick: "#B0533C", brickSoft: "#F7E3DC",
      headerTop: "#D4518F", headerBottom: "#B93777", tealDeep: "#8E2C5C",
      gold: "#C9A227", red: "#D63A2F", creamText: "#FFF6FA",
      dark: false,
    }),
  },
];

export const radius = { card: 16, chip: 999, button: 12, pill: 999 };

const KEY = "mansitk_theme";

type Ctx = { C: PaletteAlias; themeId: string; setTheme: (id: string) => void };
const ThemeContext = createContext<Ctx>({ C: PALETTES[0].palette, themeId: "glow", setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState("glow");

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

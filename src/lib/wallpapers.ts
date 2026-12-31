import * as SecureStore from "expo-secure-store";

export type Wallpaper = { id: string; name: string; from: string; to: string; accent: string };

/** خلفيات جلسة التركيز — تدرّجات لونية هادية، من غير صور خارجية. */
export const WALLPAPERS: Wallpaper[] = [
  { id: "teal", name: "تيل المنصة", from: "#256365", to: "#123536", accent: "#F6C445" },
  { id: "night", name: "ليل", from: "#1B2A4A", to: "#0A1020", accent: "#E5C15A" },
  { id: "brick", name: "طوبي", from: "#A63D22", to: "#5B1F11", accent: "#FFE0B2" },
  { id: "sand", name: "رملي", from: "#E8D6B8", to: "#C9A97A", accent: "#1D5557" },
];

const KEY = "mansitk_wallpaper";

export async function savedWallpaper(): Promise<string> {
  try {
    return (await SecureStore.getItemAsync(KEY)) ?? "teal";
  } catch {
    return "teal";
  }
}

export async function setWallpaper(id: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEY, id);
  } catch {}
}

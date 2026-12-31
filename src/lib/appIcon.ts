import { NativeModules, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export type IconName = "default" | "owl" | "glossy" | "calligraphy";

export const APP_ICONS: { name: IconName; label: string; asset: number }[] = [
  { name: "default", label: "الشتلة", asset: require("../../assets/appicons/appicon-handdrawn.png") },
  { name: "owl", label: "البومة", asset: require("../../assets/appicons/appicon-owl.png") },
  { name: "glossy", label: "لامع", asset: require("../../assets/appicons/appicon-glossy3d.png") },
  { name: "calligraphy", label: "كاليجرافي", asset: require("../../assets/appicons/appicon-calligraphy.png") },
];

const KEY = "mansitk_app_icon";

/** الأيقونة المختارة — بتتخزن على الجهاز عشان تفضل بعد قفل التطبيق. */
export async function savedIcon(): Promise<IconName> {
  const value = await SecureStore.getItemAsync(KEY);
  return (value as IconName) ?? "default";
}

export async function changeAppIcon(name: IconName): Promise<void> {
  if (Platform.OS !== "android") throw new Error("تغيير الأيقونة متاح على أندرويد بس");
  const mod = NativeModules.AppIcon;
  if (!mod?.setIcon) throw new Error("تغيير الأيقونة مش متاح في النسخة دي");
  await mod.setIcon(name);
  await SecureStore.setItemAsync(KEY, name);
}

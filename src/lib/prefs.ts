import * as SecureStore from "expo-secure-store";

const KEY = "mansitk_religion";

export type Religion = "muslim" | "christian";

export async function getReligion(): Promise<Religion> {
  try {
    const v = await SecureStore.getItemAsync(KEY);
    return v === "christian" ? "christian" : "muslim";
  } catch {
    return "muslim";
  }
}

export async function setReligion(r: Religion): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEY, r);
  } catch {}
}

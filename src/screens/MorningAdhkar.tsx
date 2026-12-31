import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { MORNING_EVENING } from "../lib/adhkar";
import { getReligion } from "../lib/prefs";
import { T, Small, F, shadowCard } from "../parity";

// ٣ أذكار قصيرة من «حصن المسلم» (نفس نص أذكار التطبيق، مش مكتوبة من عندنا).
const IDS = [78, 86, 95];
const KEY = "mansitk_morning_adhkar";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** هل نعرض أذكار الصباح؟ مسلم، ولسه متعرضتش النهارده. */
export async function shouldShowMorningAdhkar(): Promise<boolean> {
  try {
    const religion = await getReligion();
    if (religion === "christian") return false;
    const last = await SecureStore.getItemAsync(KEY);
    return last !== today();
  } catch {
    return false;
  }
}

export async function markMorningAdhkarDone(): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEY, today());
  } catch {}
}

/** أذكار الصباح — بتظهر مرة واحدة في اليوم أول ما يفتح التطبيق. */
export default function MorningAdhkar({ onDone }: { onDone: () => void }) {
  const items = useMemo(() => IDS.map((id) => MORNING_EVENING.find((a) => a.id === id)).filter(Boolean) as { id: number; text: string; repeat: number }[], []);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const allDone = items.every((a) => checked[a.id]);

  const finish = async () => {
    if (!allDone) return;
    await markMorningAdhkarDone();
    onDone();
  };

  return (
    <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: T.tealDeep, zIndex: 60 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 56, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <Text style={{ fontFamily: F.xbold, fontSize: 22, color: T.creamText, textAlign: "right" }}>أذكار الصباح</Text>
        <Small style={{ marginTop: 6, marginBottom: 14, textAlign: "right", color: T.creamText }}>
          تلات أذكار قصيرة تبدأ بيها يومك — علّم على كل واحد واقراه.
        </Small>

        <View style={{ gap: 10 }}>
          {items.map((a) => {
            const on = !!checked[a.id];
            return (
              <Pressable
                key={a.id}
                onPress={() => setChecked((c) => ({ ...c, [a.id]: !c[a.id] }))}
                style={[{ backgroundColor: T.card, borderRadius: 18, padding: 14, flexDirection: "row-reverse", alignItems: "flex-start", gap: 10, borderWidth: on ? 1.5 : 1, borderColor: on ? T.brick : T.border }, shadowCard]}
              >
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: on ? T.brick : T.surface2, alignItems: "center", justifyContent: "center", marginTop: 2 }}>
                  {on && <Feather name="check" size={15} color={T.onBrick} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 26, color: T.ink, textAlign: "right" }}>{a.text}</Text>
                  {a.repeat > 1 && (
                    <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.inkSoft, textAlign: "right", marginTop: 6 }}>تتقال {a.repeat} مرات</Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={finish}
          disabled={!allDone}
          style={[{ marginTop: 16, borderRadius: 14, minHeight: 50, alignItems: "center", justifyContent: "center", backgroundColor: allDone ? T.brick : T.surface2, opacity: allDone ? 1 : 0.6 }, allDone ? shadowCard : null]}
        >
          <Text style={{ fontFamily: F.xbold, fontSize: 15, color: allDone ? T.onBrick : T.inkSoft }}>تم</Text>
        </Pressable>

        {!allDone && <Small style={{ marginTop: 8, textAlign: "center", color: T.creamText, opacity: 0.7 }}>علّم على التلاتة عشان الزرار يفتح.</Small>}
      </ScrollView>
    </View>
  );
}

import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { MORNING_EVENING } from "../lib/adhkar";
import { T, Title, Small, F, shadowCard } from "../parity";

/** أذكار الصباح والمساء — النص منقول حرفيًا من «حصن المسلم»، والعدّاد محلي بالكامل. */
export default function AdhkarScreen({ onClose }: { onClose: () => void }) {
  const [counts, setCounts] = useState<Record<number, number>>({});

  const bump = (id: number, repeat: number) => {
    setCounts((c) => {
      const now = Math.min(repeat, (c[id] ?? 0) + 1);
      return { ...c, [id]: now };
    });
  };

  const done = MORNING_EVENING.filter((a) => (counts[a.id] ?? 0) >= a.repeat).length;

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <Title size={24}>أذكار الصباح والمساء</Title>
        <Pressable onPress={onClose} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }}>
          <Feather name="x" size={18} color={T.inkSoft} />
        </Pressable>
      </View>
      <Small style={{ marginBottom: 14 }}>
        خلّصت {done} من {MORNING_EVENING.length} — دوس على الذكر عشان تعدّه.
      </Small>

      <View style={{ gap: 10 }}>
        {MORNING_EVENING.map((item) => {
          const c = counts[item.id] ?? 0;
          const complete = c >= item.repeat;
          return (
            <Pressable
              key={item.id}
              onPress={() => bump(item.id, item.repeat)}
              style={[
                { backgroundColor: complete ? "rgba(29,85,87,0.10)" : T.card, borderRadius: 16, padding: 14, borderWidth: complete ? 1 : 0, borderColor: T.teal },
                shadowCard,
              ]}
            >
              <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 26, color: T.ink, textAlign: "right" }}>{item.text}</Text>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
                  <Feather name={complete ? "check-circle" : "circle"} size={15} color={complete ? T.teal : T.inkSoft} />
                  <Text style={{ fontFamily: F.bold, fontSize: 11.5, color: complete ? T.teal : T.inkSoft }}>
                    {complete ? "خلصته" : `${c} / ${item.repeat}`}
                  </Text>
                </View>
                {!complete && (
                  <View style={{ backgroundColor: T.brick, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}>
                    <Text style={{ fontFamily: F.xbold, fontSize: 12, color: T.onBrick }}>عدّ</Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

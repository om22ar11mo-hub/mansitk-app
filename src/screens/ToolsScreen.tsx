import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Card, T, Title, Small, F, shadowCard } from "../parity";

export type ToolKey = "focus" | "prayer" | "stats" | "adhkar" | "wallpapers" | "alarm";

const TOOLS: { key: ToolKey; icon: string; label: string; sub: string }[] = [
  { key: "focus", icon: "timer", label: "مؤقت التركيز", sub: "جلسة مذاكرة بعدّاد وإشعار" },
  { key: "prayer", icon: "moon", label: "مواقيت الصلاة", sub: "مواقيت اليوم وتنبيه الأذان" },
  { key: "stats", icon: "bar-chart-2", label: "إحصائياتي", sub: "دقايق المذاكرة والسلسلة" },
  { key: "adhkar", icon: "book-open", label: "أذكار", sub: "الصباح والمساء بعدّاد" },
  { key: "wallpapers", icon: "image", label: "خلفيات", sub: "خلفيات جلسة التركيز" },
  { key: "alarm", icon: "clock", label: "المنبه", sub: "تنبيه بموعد المذاكرة" },
];

/** أدوات التطبيق الزيادة — نفس لغة المنصة البصرية. */
export default function ToolsScreen({ onOpen, onClose }: { onOpen: (k: ToolKey) => void; onClose: () => void }) {
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <Title size={24}>أدواتي</Title>
        <Pressable onPress={onClose} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }}>
          <Feather name="x" size={18} color={T.inkSoft} />
        </Pressable>
      </View>
      <Small style={{ marginBottom: 14 }}>كل الأدوات دي بتشتغل من غير إنترنت.</Small>

      <View style={{ gap: 11 }}>
        {[0, 2, 4].map((start) => (
          <View key={start} style={{ flexDirection: "row-reverse", gap: 11 }}>
            {TOOLS.slice(start, start + 2).map((t) => (
              <Pressable
                key={t.key}
                onPress={() => onOpen(t.key)}
                style={[{ flex: 1, minHeight: 116, backgroundColor: T.card, borderRadius: 16, padding: 14, gap: 6, justifyContent: "center" }, shadowCard]}
              >
                <Feather name={(t as any).icon} size={26} color={T.brick} />
                <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.ink, textAlign: "right" }}>{t.label}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 11.5, lineHeight: 17, color: T.inkSoft, textAlign: "right" }}>{t.sub}</Text>
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

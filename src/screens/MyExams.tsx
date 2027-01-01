import { ar } from "../lib/num";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ic } from "../design/FeatherIcon";
import { tok } from "../design/tokens";
import { useTheme } from "../theme";
import { Attempt, MAX_ATTEMPTS, allAttempts } from "../lib/exams";

/** امتحاناتي — محاولات الطالب من حسابه، وبتفضل موجودة أوفلاين من الكاش. */
export default function MyExams({ onClose }: { onClose: () => void }) {
  const { themeId } = useTheme();
  const T = tok(themeId !== "glowDay");
  const [rows, setRows] = useState<{ key: string; label?: string; attempts: Attempt[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void allAttempts()
      .then((r) => setRows(r.sort((a, b) => (b.attempts.at(-1)?.at ?? 0) - (a.attempts.at(-1)?.at ?? 0))))
      .finally(() => setLoading(false));
  }, []);

  const when = (at: number) => {
    const d = new Date(at);
    return d.toLocaleDateString("ar-EG", { day: "numeric", month: "long" });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: T.paper }} contentContainerStyle={{ padding: 18, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingBottom: 14 }}>
        <Pressable onPress={onClose} accessibilityLabel="رجوع" style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
          <Ic name="arrow-right" size={15} color={T.ink} />
        </Pressable>
        <Text style={{ fontSize: 22, fontWeight: "900", letterSpacing: -0.5, color: T.ink }}>امتحاناتي</Text>
        <View style={{ flex: 1 }} />
        <Text style={{ fontSize: 10, fontWeight: "700", color: T.muted }}>{ar(rows.length)} امتحان</Text>
      </View>

      {loading ? <Text style={{ fontSize: 12, color: T.muted, textAlign: "center", marginTop: 16 }}>بنقرا محاولاتك…</Text> : null}

      {!loading && rows.length === 0
        ? (
          <View style={{ borderRadius: 4, borderWidth: 1, borderColor: T.lineStrong, backgroundColor: T.paper3, padding: 20, alignItems: "center", gap: 8 }}>
            <Ic name="file-text" size={24} color={T.brick} />
            <Text style={{ fontSize: 14, fontWeight: "900", color: T.ink, textAlign: "center" }}>لسه مفيش امتحانات</Text>
            <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.muted, textAlign: "center", lineHeight: 19 }}>
              أول ما تخلّص امتحان من المراجعات، نتيجتك هتتحفظ في حسابك وتظهر هنا.
            </Text>
          </View>
        )
        : null}

      {rows.map((r) => (
        <View key={r.key} style={{ borderRadius: 4, borderWidth: 1, borderColor: T.lineStrong, backgroundColor: T.paper3, padding: 13, marginBottom: 10 }}>
          <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: "900", color: T.ink, textAlign: "right" }}>{r.label || r.key.split("|").filter(Boolean).join(" · ") || "امتحان"}</Text>
          {r.attempts.map((a, i) => (
            <View key={a.at} style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", paddingTop: 8, marginTop: 8, borderTopWidth: 1, borderTopColor: T.line }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: T.muted }}>محاولة {ar(i + 1)} من {ar(MAX_ATTEMPTS)} · {when(a.at)}</Text>
              <Text style={{ fontSize: 12.5, fontWeight: "900", color: T.brick }}>{ar(a.score)} / {ar(a.total)}</Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

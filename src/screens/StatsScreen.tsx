import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ic } from "../design/FeatherIcon";
import { Stats, lastSevenDays, loadStats, minutesToday, streak, totalHours } from "../lib/stats";
import { Card, T, Title, Small, F, shadowCard } from "../parity";

/** إحصائياتي — كلها محسوبة من سجل الجلسات المحفوظ على الجهاز (أوفلاين). */
export default function StatsScreen({ onClose }: { onClose: () => void }) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    void loadStats().then(setStats);
  }, []);

  const mins = stats ? minutesToday(stats) : 0;
  const days = stats ? lastSevenDays(stats) : [];
  const max = Math.max(60, ...days.map((d) => d.minutes));

  const hasData = !!stats && (stats.sessions?.length ?? 0) > 0;

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      {!hasData ? (
        <View style={[{ backgroundColor: T.card, borderRadius: 16, padding: 20, alignItems: "center", gap: 8 }, shadowCard]}>
          <Ic name="clock" size={26} color={T.brick} />
          <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.ink, textAlign: "center" }}>لسه مفيش جلسات متسجّلة</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "center", lineHeight: 20 }}>
            أول ما تخلّص جلسة من مؤقت التركيز، الدقايق والسلسلة وهيظهر هنا لوحدهم.
          </Text>
        </View>
      ) : null}
      {hasData ? (
        <View style={{ flexDirection: "row-reverse", gap: 11 }}>
          <Stat label="دقايق النهاردة" value={String(mins)} unit="دقيقة" />
          <Stat label="أيام متواصلة" value={String(stats ? streak(stats) : 0)} unit="يوم" />
        </View>
      ) : null}
      {hasData ? (
        <View style={{ flexDirection: "row-reverse", gap: 11, marginTop: 11 }}>
          <Stat label="إجمالي الساعات" value={(stats ? totalHours(stats) : 0).toFixed(1)} unit="ساعة" />
          <Stat label="هدف اليوم" value={String(stats?.goalMinutes ?? 60)} unit="دقيقة" />
        </View>
      ) : null}

      {hasData ? (
        <Card style={{ padding: 16, marginTop: 16 }}>
        <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink, textAlign: "right", marginBottom: 12 }}>آخر ٧ أيام</Text>
        <View style={{ flexDirection: "row-reverse", alignItems: "flex-end", justifyContent: "space-between", height: 120 }}>
          {days.map((d) => (
            <View key={d.label} style={{ flex: 1, alignItems: "center", gap: 6 }}>
              <View style={{ width: 18, height: Math.max(4, (d.minutes / max) * 90), borderRadius: 6, backgroundColor: d.minutes > 0 ? T.brick : T.surface2 }} />
              <Text style={{ fontFamily: F.body, fontSize: 10, color: T.inkSoft }}>{d.label}</Text>
            </View>
          ))}
        </View>
        </Card>
      ) : null}

      <Small style={{ marginTop: 12 }}>الدقايق بتتسجّل من مؤقت التركيز. الإحصائيات محفوظة على جهازك وبتشتغل من غير نت.</Small>
    </ScrollView>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <View style={[{ flex: 1, backgroundColor: T.card, borderRadius: 16, padding: 14, alignItems: "center", gap: 2 }, shadowCard]}>
      <Text style={{ fontFamily: F.display, fontSize: 30, color: T.teal }}>{value}</Text>
      <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft }}>{unit}</Text>
      <Text style={{ fontFamily: F.bold, fontSize: 11.5, color: T.ink, textAlign: "center", marginTop: 2 }}>{label}</Text>
    </View>
  );
}

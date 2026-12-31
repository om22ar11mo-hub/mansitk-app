import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { alarmAvailable, cancelAlarm, nextAlarmAt, scheduleAlarmAt } from "../lib/alarm";
import { T, Small, F, shadowCard } from "../parity";

const ID = "manual";
const pad = (n: number) => String(n).padStart(2, "0");

/** منبه المسألة — شاشة كاملة بترن لحد ما تحل ٣ مسائل. بيشتغل من غير نت. */
export default function AlarmScreen({ onClose }: { onClose: () => void }) {
  const now = new Date();
  const [hour, setHour] = useState((now.getHours() + 1) % 24);
  const [minute, setMinute] = useState(0);
  const [note, setNote] = useState("");
  const [armedAt, setArmedAt] = useState(0);

  useEffect(() => {
    nextAlarmAt(ID).then(setArmedAt);
  }, []);

  const set = async () => {
    const target = new Date();
    target.setHours(hour, minute, 0, 0);
    if (target.getTime() <= Date.now()) target.setDate(target.getDate() + 1);
    const ok = await scheduleAlarmAt(ID, target, "منبه المسألة");
    if (ok) {
      setArmedAt(target.getTime());
      setNote(`المنبه اتظبط على ${pad(hour)}:${pad(minute)} — هيصحّيك بشاشة مسائل وميقفلش غير لما تحل ٣ مسائل.`);
    } else {
      setNote("المنبه بالشاشة الكاملة بيشتغل على أندرويد بس.");
    }
  };

  const off = async () => {
    await cancelAlarm(ID);
    setArmedAt(0);
    setNote("المنبه اتقفل.");
  };

  const armedLabel = armedAt
    ? `${pad(new Date(armedAt).getHours())}:${pad(new Date(armedAt).getMinutes())} — ${new Date(armedAt).toDateString() === new Date().toDateString() ? "النهارده" : "بكرة"}`
    : "";

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <Small style={{ marginBottom: 14, textAlign: "right", color: T.creamText, opacity: 0.9 }}>
        لما المنبه يضرب، الشاشة بتفتح فوق القفل وبترن. عشان يوقف لازم تحل ٣ مسائل جمع بسيطة صح — مفيش زرار إغلاق ومفيش مؤقت.
      </Small>

      <View style={[{ backgroundColor: T.card, borderRadius: 16, padding: 20, alignItems: "center", gap: 16 }, shadowCard]}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 14 }}>
          <Stepper value={hour} onChange={(v) => setHour((v + 24) % 24)} max={23} />
          <Text style={{ fontFamily: F.display, fontSize: 44, color: T.teal }}>:</Text>
          <Stepper value={minute} onChange={(v) => setMinute((v + 60) % 60)} max={59} />
        </View>
        <Text style={{ fontFamily: F.display, fontSize: 30, color: T.ink }}>{pad(hour)}:{pad(minute)}</Text>
      </View>

      <Pressable onPress={set} style={[{ marginTop: 16, backgroundColor: T.brick, borderRadius: 12, minHeight: 46, alignItems: "center", justifyContent: "center" }, shadowCard]}>
        <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.onBrick }}>ظبّط المنبه</Text>
      </Pressable>

      {!!armedAt && (
        <Pressable onPress={off} style={[{ marginTop: 10, borderRadius: 16, padding: 14, backgroundColor: T.card, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, shadowCard]}>
          <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: T.ink }}>المنبه شغال: {armedLabel}</Text>
          <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.brick }}>قفله</Text>
        </Pressable>
      )}

      {!!note && <Small style={{ marginTop: 10, textAlign: "right", color: T.creamText }}>{note}</Small>}

      <View style={[{ marginTop: 16, borderRadius: 16, padding: 14, backgroundColor: T.card, gap: 6 }, shadowCard]}>
        <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>شكل الرنين</Text>
        <Text style={{ fontFamily: F.body, fontSize: 12.5, color: T.inkSoft, textAlign: "right", lineHeight: 22 }}>
          ٣ مسائل جمع (زي ١٩ + ٣٩ = ؟). الرنين مستمر بين المسائل، والإجابة الغلط بتطلع «غلط — ركز تاني» والمنبه يفضل رانّ ويكرر نفس السؤال.
        </Text>
      </View>
    </ScrollView>
  );
}

function Stepper({ value, onChange, max }: { value: number; onChange: (v: number) => void; max: number }) {
  return (
    <View style={{ alignItems: "center", gap: 6 }}>
      <Pressable onPress={() => onChange(value + 1)} style={{ width: 40, height: 34, borderRadius: 10, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
        <Feather name="chevron-up" size={18} color={T.ink} />
      </Pressable>
      <Text style={{ fontFamily: F.bold, fontSize: 16, color: T.ink, width: 40, textAlign: "center" }}>{String(value).padStart(2, "0")}</Text>
      <Pressable onPress={() => onChange(value - 1)} style={{ width: 40, height: 34, borderRadius: 10, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
        <Feather name="chevron-down" size={18} color={T.ink} />
      </Pressable>
    </View>
  );
}

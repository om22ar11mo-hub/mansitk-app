import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { scheduleInSeconds } from "../lib/notify";
import { alarmAvailable, scheduleAlarm } from "../lib/alarm";
import { T, Title, Small, F, shadowCard } from "../parity";

/** منبه المذاكرة — إشعار محلي على الجهاز، بيشتغل من غير نت. */
export default function AlarmScreen({ onClose }: { onClose: () => void }) {
  const now = new Date();
  const [hour, setHour] = useState((now.getHours() + 1) % 24);
  const [minute, setMinute] = useState(0);
  const [note, setNote] = useState("");

  const set = async () => {
    const target = new Date();
    target.setHours(hour, minute, 0, 0);
    if (target.getTime() <= Date.now()) target.setDate(target.getDate() + 1);
    const seconds = Math.round((target.getTime() - Date.now()) / 1000);
    const label = "منبه المسألة";
    const armed = await scheduleAlarm(target, label);
    const id = armed ? "alarm" : await scheduleInSeconds(seconds, "وقت المذاكرة ⏰", "يلا نبدأ جلسة تركيز — المنصة مستنياك.");
    setNote(
      armed
        ? `المنبه اتظبط على ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} — هيصحّيك بشاشة مسائل.`
        : id
        ? `هيوصلك تنبيه عادي الساعة ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} (شاشة المنبه مش متاحة على الجهاز ده).`
        : "محتاج تسمح بالإشعارات من إعدادات الجهاز.",
    );
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <Title size={24}>المنبه</Title>
        <Pressable onPress={onClose} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }}>
          <Feather name="x" size={18} color={T.inkSoft} />
        </Pressable>
      </View>
      <Small style={{ marginBottom: 16 }}>اختار وقت التنبيه، وهيوصلك إشعار على الجهاز.</Small>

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

      {!!note && <Small style={{ marginTop: 10 }}>{note}</Small>}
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

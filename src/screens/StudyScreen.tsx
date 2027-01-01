import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { F, T, shadowCard } from "../parity";

type Props = {
  onTimer: () => void;
  onQuiz: () => void;
  onExam: () => void;
  onCorrect: () => void;
  onAlarm: () => void;
  onSign: () => void;
};

/** ذاكر — ابدأ / اختبر نفسك / أدوات */
export default function StudyScreen(props: Props) {
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      {/* الصفوف اللي ملهاش شاشة حقيقية اتشالت: «مساعد الدراسة» كان تكرار
          لنفس المنظّم، و«الامتحانات/التصحيح/لغة الإشارة» كانوا بيفتحوا
          أبو العريف غلط، و«منبه المسألة» بقى هييجي جوه حسابي باسم «صحيني يا». */}
      <Head title="ابدأ" />
      <Row icon="calendar" title="منظّم المذاكرة" sub="خطة يومك وأسبوعك" onPress={props.onTimer} />
    </ScrollView>
  );
}

function Head({ title }: { title: string }) {
  return <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.onBg, textAlign: "right", marginTop: 22, marginBottom: 10 }}>{title}</Text>;
}

function Row({ icon, title, sub, onPress }: { icon: any; title: string; sub?: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[{ marginBottom: 9, borderRadius: 22, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 14, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}>
      <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={20} color={T.brick} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.xbold, fontSize: 14.5, color: T.ink, textAlign: "right" }}>{title}</Text>
        {!!sub && <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, textAlign: "right" }}>{sub}</Text>}
      </View>
      <Feather name="chevron-left" size={16} color={T.inkSoft} />
    </Pressable>
  );
}

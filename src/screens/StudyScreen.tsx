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
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 170 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontFamily: F.xbold, fontSize: 23, color: T.onBg, textAlign: "right", marginTop: 6 }}>ذاكر</Text>

      <Head title="ابدأ" />
      <Row icon="clock" title="مساعد الدراسة" sub="جلسة تركيز بمؤقت" onPress={props.onTimer} />
      <Row icon="calendar" title="منظّم المذاكرة" sub="خطة يومك وأسبوعك" onPress={props.onTimer} />

      <Head title="اختبر نفسك" />
      <Row icon="file-text" title="الامتحانات" sub="امتحن في أي مادة" onPress={props.onExam} />
      <Row icon="edit-2" title="التصحيح" sub="ابعت إجابتك" onPress={props.onCorrect} />

      <Head title="أدوات" />
      <Row icon="bell" title="منبه المسألة" sub="اصحى وحل" onPress={props.onAlarm} />
      <Row icon="message-circle" title="لغة الإشارة" sub="اتعلم وترجم" onPress={props.onSign} />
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

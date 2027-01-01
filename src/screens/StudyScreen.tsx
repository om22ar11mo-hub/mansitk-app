import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ic } from "../design/FeatherIcon";
import { tok } from "../design/tokens";
import { useTheme } from "../theme";

type Props = {
  onTimer: () => void;
  onQuiz: () => void;
  onExam: () => void;
  onCorrect: () => void;
  onAlarm: () => void;
  onSign: () => void;
};

/** ذاكر — بلون وخطوط التصميم المعتمد: ورق، عناوين أقسام بخط رفيع، كروت ورقية. */
export default function StudyScreen(props: Props) {
  const { themeId } = useTheme();
  const T = tok(themeId !== "glowDay");

  const head = (n: string, title: string) => (
    <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 9, marginTop: 22, marginBottom: 10 }}>
      <Text style={{ fontFamily: undefined, fontSize: 11, fontWeight: "800", color: T.brick }}>{n}</Text>
      <Text style={{ fontSize: 13, fontWeight: "900", color: T.ink, letterSpacing: -0.2 }}>{title}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: T.line }} />
    </View>
  );

  const row = (icon: string, title: string, sub: string, onPress?: () => void) => (
    <Pressable
      key={title}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: 12,
        padding: 12,
        marginBottom: 9,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: T.lineStrong,
        backgroundColor: T.paper3,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <View style={{ width: 34, height: 34, borderRadius: 4, alignItems: "center", justifyContent: "center", backgroundColor: T.paper2 }}>
        <Ic name={icon} size={17} color={T.brick} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 13, fontWeight: "800", color: T.ink, textAlign: "right" }}>{title}</Text>
        <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.muted, textAlign: "right" }}>{sub}</Text>
      </View>
      <Ic name="chevron-left" size={15} color={T.muted} />
    </Pressable>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.paper }}
      contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: "row-reverse", alignItems: "baseline", justifyContent: "space-between", paddingBottom: 12 }}>
        <Text style={{ fontSize: 24, fontWeight: "900", letterSpacing: -0.6, color: T.ink }}>ذاكر</Text>
        <Text style={{ fontSize: 10, fontWeight: "700", color: T.muted }}>أدوات المذاكرة</Text>
      </View>

      {/* كارت البدء: جلسة مذاكرة بعدّاد — أول حاجة في إيده */}
      <Pressable
        onPress={props.onTimer}
        style={({ pressed }) => ({
          borderRadius: 4,
          borderWidth: 1,
          borderColor: T.lineStrong,
          backgroundColor: T.paper3,
          padding: 14,
          flexDirection: "row-reverse",
          alignItems: "center",
          gap: 12,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontSize: 14, fontWeight: "900", color: T.ink, textAlign: "right" }}>ابدأ جلسة مذاكرة</Text>
          <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.muted, textAlign: "right" }}>عدّاد ٢٥ دقيقة، وشغّال من غير نت</Text>
        </View>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
          <Ic name="play" size={18} color={T.coverInk} />
        </View>
      </Pressable>

      {head("١", "اختبر نفسك")}
      {row("file-text", "الامتحانات", "امتحن في أي مادة", props.onExam)}
      {row("edit-2", "التصحيح", "اعرف نقاط ضعفك", props.onCorrect)}

      {head("٢", "أدوات")}
      {row("message-circle", "لغة الإشارة", "اتعلم وترجم", props.onSign)}

      <View style={{ marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: T.line }}>
        <Text style={{ fontSize: 10.5, fontWeight: "600", color: T.muted, textAlign: "right", lineHeight: 18 }}>
          المؤقت والمنظّم والعدّادات بيشتغلوا من غير إنترنت. دقايقك بتتسجّل على جهازك وتظهر في «إحصائياتي».
        </Text>
      </View>
    </ScrollView>
  );
}

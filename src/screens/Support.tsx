import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MOODS, readMoods, setTodayMood, todayMood } from "../lib/mood";
import { PaletteAlias, radius, useTheme } from "../theme";

const QUOTES = [
  "اللي بتحله النهارده مش هيتحل لوحده بكرة.",
  "المذاكرة مش لازم تكون مثالية، لازم تكون حصلت.",
  "لما تحس إنك مش قادر، اعمل أول ٥ دقايق بس. الباقي بيمشي.",
  "درجتك مش قيمتك. مجهودك اللي بيتكرر هو اللي بيبني.",
  "اليوم اللي فات مش هيترجع، واللي جاي مش في إيدك. اللي في إيدك ساعة واحدة دلوقتي.",
  "الملخص اللي كتبته بإيدك بيوصل أسرع من اللي قرأته عشر مرات.",
  "الراحة جزء من الخطة، مش عكسها.",
  "مش كل يوم هيكون قوي. المهم ترجع تاني.",
];

export default function Support({ onClose }: { onClose: () => void }) {
  const { C } = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  const [mood, setMood] = useState<number | null>(null);
  const [history, setHistory] = useState<{ date: string; value: number }[]>([]);
  const [quote, setQuote] = useState(0);

  // تمرين التنفس 4-4-6
  const scale = useRef(new Animated.Value(0.55)).current;
  const [phase, setPhase] = useState<"idle" | "in" | "hold" | "out">("idle");

  useEffect(() => {
    void todayMood().then(setMood);
    void readMoods().then(setHistory);
  }, []);

  const breathe = () => {
    setPhase("in");
    Animated.timing(scale, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => {
      setPhase("hold");
      setTimeout(() => {
        setPhase("out");
        Animated.timing(scale, { toValue: 0.55, duration: 6000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => setPhase("idle"));
      }, 4000);
    });
  };

  const phaseLabel = phase === "in" ? "شهيق… ٤" : phase === "hold" ? "احبس… ٤" : phase === "out" ? "زفير… ٦" : "ابدأ التمرين";

  return (
    <View style={s.wrap}>
      <View style={s.header}>
        <Pressable onPress={onClose} hitSlop={12}>
          <Text style={s.close}>رجوع</Text>
        </Pressable>
        <Text style={s.title}>نفسي ومعنوي</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.sectionTitle}>إيه مزاجك النهارده؟</Text>
        <View style={s.moods}>
          {MOODS.map((m) => (
            <Pressable
              key={m.value}
              style={[s.moodItem, mood === m.value && s.moodOn]}
              onPress={async () => { setMood(m.value); setHistory(await setTodayMood(m.value)); }}
            >
              <Text style={s.face}>{m.face}</Text>
              <Text style={s.moodLabel}>{m.label}</Text>
            </Pressable>
          ))}
        </View>
        {history.length > 0 ? <Text style={s.hint}>سجّلت مزاجك {history.length} يوم — بيتحفظ على جهازك بس.</Text> : null}

        <Text style={s.sectionTitle}>تمرين تنفّس ٤-٤-٦</Text>
        <View style={s.breatheCard}>
          <Animated.View style={[s.circle, { transform: [{ scale }] }]} />
          <Text style={s.phase}>{phaseLabel}</Text>
          <Pressable style={s.startBtn} onPress={breathe} disabled={phase !== "idle"}>
            <Text style={s.startText}>{phase === "idle" ? "ابدأ" : "…"}</Text>
          </Pressable>
          <Text style={s.hint}>شهيق ٤ ثواني، احبس ٤، وزفير ٦. كرّرها ٤ مرات.</Text>
        </View>

        <Text style={s.sectionTitle}>كلمة ليك</Text>
        <View style={s.quoteCard}>
          <Text style={s.quote}>{QUOTES[quote]}</Text>
          <Pressable onPress={() => setQuote((q) => (q + 1) % QUOTES.length)} style={s.nextBtn}>
            <Text style={s.nextText}>كلمة تانية</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const makeStyles = (C: PaletteAlias) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "transparent" },
  header: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 14 },
  close: { color: C.accent, fontWeight: "700" },
  title: { color: C.ink, fontSize: 18, fontWeight: "800", writingDirection: "rtl" },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { color: C.muted, fontSize: 12, fontWeight: "700", textAlign: "right", marginTop: 16, marginBottom: 8, writingDirection: "rtl" },
  moods: { flexDirection: "row-reverse", gap: 6 },
  moodItem: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: radius.card, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface },
  moodOn: { borderColor: C.accent, backgroundColor: C.accentSoft },
  face: { fontSize: 22 },
  moodLabel: { color: C.muted, fontSize: 9, marginTop: 4, textAlign: "center" },
  hint: { color: C.muted, fontSize: 11, marginTop: 8, textAlign: "right", writingDirection: "rtl" },
  breatheCard: { backgroundColor: C.surface, borderRadius: radius.card, borderWidth: 1.5, borderColor: C.line, padding: 18, alignItems: "center" },
  circle: { width: 130, height: 130, borderRadius: 65, backgroundColor: C.accentSoft, borderWidth: 2, borderColor: C.accentLine, marginBottom: 14 },
  phase: { color: C.ink, fontWeight: "800", fontSize: 15, writingDirection: "rtl" },
  startBtn: { marginTop: 10, backgroundColor: C.accent, borderRadius: radius.button, paddingHorizontal: 28, paddingVertical: 11 },
  startText: { color: C.onAccent, fontWeight: "800" },
  quoteCard: { backgroundColor: C.accentSoft, borderRadius: radius.card, borderWidth: 1.5, borderColor: C.accentLine, padding: 18 },
  quote: { color: C.ink, fontSize: 15, lineHeight: 25, textAlign: "right", writingDirection: "rtl", fontWeight: "600" },
  nextBtn: { marginTop: 12, alignSelf: "flex-start" },
  nextText: { color: C.accent, fontWeight: "700", fontSize: 12 },
});

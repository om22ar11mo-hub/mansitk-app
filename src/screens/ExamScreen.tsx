import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ic } from "../design/FeatherIcon";
import { tok } from "../design/tokens";
import { useTheme } from "../theme";
import { Attempt, MAX_ATTEMPTS, Question, fetchExam, loadAttempts, saveAttempt, scoreAttempt } from "../lib/exams";

type Props = { reviewId: string; title: string; onClose: () => void };

/** الامتحان — سؤال ورا سؤال، سهل ← متوسط ← صعب، ٣ محاولات، ونتيجة في الآخر. */
export default function ExamScreen({ reviewId, title, onClose }: Props) {
  const { themeId } = useTheme();
  const T = tok(themeId !== "glowDay");

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [running, setRunning] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number; essayPending: number } | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const [qs, prev] = await Promise.all([fetchExam(reviewId), loadAttempts(reviewId)]);
      if (!alive) return;
      setQuestions(qs);
      setAttempts(prev);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [reviewId]);

  const q = questions[index];
  const finished = index >= questions.length;
  const used = attempts.length;

  const finish = async () => {
    const scored = scoreAttempt(questions, answers);
    const saved = await saveAttempt(reviewId, { at: Date.now(), ...scored, answers });
    setAttempts(saved);
    setResult(scored);
    setRunning(false);
  };

  const card = (children: React.ReactNode) => (
    <View style={{ borderRadius: 4, borderWidth: 1, borderColor: T.lineStrong, backgroundColor: T.paper3, padding: 14, marginBottom: 10 }}>{children}</View>
  );

  const head = (sub?: string) => (
    <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingBottom: 12 }}>
      <Pressable onPress={onClose} accessibilityLabel="رجوع" style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
        <Ic name="arrow-right" size={15} color={T.ink} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 9, fontWeight: "700", color: T.muted, textAlign: "right" }}>{sub ?? "امتحان"}</Text>
        <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "900", color: T.ink, textAlign: "right" }}>{title}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: T.paper }} contentContainerStyle={{ padding: 18, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {head(result ? "النتيجة" : running ? `سؤال ${index + 1} من ${questions.length}` : "امتحان")}

      {loading ? <Text style={{ fontSize: 12, color: T.muted, textAlign: "center", marginTop: 20 }}>بنجهّز الامتحان…</Text> : null}

      {/* مفيش أسئلة: بنقولها صريح بدل ما نخترع */}
      {!loading && questions.length === 0
        ? card(
            <View style={{ alignItems: "center", gap: 8, paddingVertical: 8 }}>
              <Ic name="file-text" size={24} color={T.brick} />
              <Text style={{ fontSize: 14, fontWeight: "900", color: T.ink, textAlign: "center" }}>الامتحان لسه مش جاهز</Text>
              <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.muted, textAlign: "center", lineHeight: 19 }}>
                أسئلة المراجعة دي بتتضاف من المنصة. أول ما تنزل هتلاقيها هنا جاهزة، ومفيش أسئلة من عندنا.
              </Text>
            </View>,
          )
        : null}

      {/* شاشة البدء */}
      {!loading && questions.length > 0 && !running && !result
        ? card(
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 13, fontWeight: "800", color: T.ink, textAlign: "right" }}>
                {questions.length} سؤال · {questions.reduce((n, x) => n + x.marks, 0)} درجة
              </Text>
              <Text style={{ fontSize: 11, fontWeight: "600", color: T.muted, textAlign: "right", lineHeight: 18 }}>
                الأسئلة بتبدأ سهلة وتصعّب. معاك {MAX_ATTEMPTS} محاولات، واستخدمت {used}.
              </Text>
              <Pressable
                onPress={() => {
                  setAnswers({});
                  setIndex(0);
                  setResult(null);
                  setRunning(true);
                }}
                disabled={used >= MAX_ATTEMPTS}
                style={{ marginTop: 6, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: used >= MAX_ATTEMPTS ? T.paper2 : T.brick, borderWidth: used >= MAX_ATTEMPTS ? 1 : 0, borderColor: T.lineStrong }}
              >
                <Text style={{ fontSize: 12, fontWeight: "900", color: used >= MAX_ATTEMPTS ? T.muted : T.coverInk }}>
                  {used >= MAX_ATTEMPTS ? "خلصت المحاولات التلاتة" : used === 0 ? "ابدأ الامتحان" : `ابدأ المحاولة ${used + 1}`}
                </Text>
              </Pressable>
            </View>,
          )
        : null}

      {/* سؤال جاري */}
      {running && q
        ? card(
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
                <Text style={{ fontSize: 9.5, fontWeight: "800", color: T.brick }}>
                  {q.difficulty === "easy" ? "سهل" : q.difficulty === "medium" ? "متوسط" : "صعب"}
                </Text>
                <Text style={{ fontSize: 9.5, fontWeight: "700", color: T.muted }}>{q.kind === "essay" ? "مقالي" : "اختيار من متعدد"} · {q.marks} درجة</Text>
              </View>
              <Text style={{ fontSize: 13, fontWeight: "800", color: T.ink, textAlign: "right", lineHeight: 21 }}>{q.text}</Text>
              {q.kind === "mcq"
                ? (q.choices ?? []).map((c) => {
                    const on = answers[q.id] === c;
                    return (
                      <Pressable
                        key={c}
                        onPress={() => setAnswers((a) => ({ ...a, [q.id]: c }))}
                        style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8, padding: 11, borderRadius: 4, borderWidth: 1, borderColor: on ? T.brick : T.line, backgroundColor: on ? T.paper2 : "transparent" }}
                      >
                        <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: on ? T.brick : T.lineStrong, alignItems: "center", justifyContent: "center" }}>
                          {on ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: T.brick }} /> : null}
                        </View>
                        <Text style={{ flex: 1, fontSize: 12, fontWeight: "600", color: T.ink, textAlign: "right" }}>{c}</Text>
                      </Pressable>
                    );
                  })
                : (
                  <TextInput
                    value={answers[q.id] ?? ""}
                    onChangeText={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                    placeholder="اكتب إجابتك…"
                    placeholderTextColor={T.muted}
                    multiline
                    textAlign="right"
                    style={{ minHeight: 96, borderWidth: 1, borderColor: T.line, borderRadius: 4, padding: 10, color: T.ink, fontSize: 12.5, lineHeight: 20, textAlignVertical: "top" }}
                  />
                )}
              <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 4 }}>
                {index > 0 ? (
                  <Pressable onPress={() => setIndex((i) => Math.max(0, i - 1))} style={{ flex: 1, height: 40, borderRadius: 20, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 11.5, fontWeight: "800", color: T.ink }}>السابق</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => (index + 1 >= questions.length ? void finish() : setIndex((i) => i + 1))}
                  style={{ flex: 1.3, height: 40, borderRadius: 20, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}
                >
                  <Text style={{ fontSize: 11.5, fontWeight: "900", color: T.coverInk }}>{index + 1 >= questions.length ? "سلّم الامتحان" : "التالي"}</Text>
                </Pressable>
              </View>
            </View>,
          )
        : null}

      {/* النتيجة */}
      {result
        ? card(
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 22, fontWeight: "900", color: T.ink, textAlign: "center" }}>{result.score} / {result.total}</Text>
              <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.muted, textAlign: "center" }}>
                المحاولة {attempts.length} من {MAX_ATTEMPTS}
                {result.essayPending > 0 ? ` · ${result.essayPending} درجة مقالية مستنية التصحيح` : ""}
              </Text>
              <Pressable onPress={onClose} style={{ marginTop: 6, height: 42, borderRadius: 21, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "900", color: T.coverInk }}>تمام</Text>
              </Pressable>
            </View>,
          )
        : null}

      {/* المحاولات السابقة */}
      {attempts.length > 0 && !running
        ? (
          <View style={{ marginTop: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: "800", color: T.muted, textAlign: "right", marginBottom: 8 }}>محاولاتك</Text>
            {attempts.map((a, i) => (
              <View key={a.at} style={{ flexDirection: "row-reverse", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: T.line }}>
                <Text style={{ fontSize: 11.5, fontWeight: "700", color: T.ink }}>المحاولة {i + 1}</Text>
                <Text style={{ fontSize: 11.5, fontWeight: "900", color: T.brick }}>{a.score} / {a.total}</Text>
              </View>
            ))}
          </View>
        )
        : null}
    </ScrollView>
  );
}

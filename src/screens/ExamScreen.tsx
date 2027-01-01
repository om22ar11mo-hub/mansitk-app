import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ic } from "../design/FeatherIcon";
import { tok } from "../design/tokens";
import { useTheme } from "../theme";
import { ar } from "../lib/num";
import { Attempt, MAX_ATTEMPTS, Question, fetchQuestions, loadAttempts, rememberLabel, saveAttempt, scoreAttempt } from "../lib/exams";

type Props = { reviewId: string; title: string; subject: string; grade: string; onClose: () => void };

/** الامتحان — أسئلة المنصة بالترتيب، إجابة واحدة، سبب بعد كل إجابة، ٣ محاولات، ونتيجة. */
export default function ExamScreen({ reviewId, title, subject, grade, onClose }: Props) {
  const { themeId } = useTheme();
  const T = tok(themeId !== "glowDay");
  // المحاولة بتتحفظ في الحساب على review_id بتاع المراجعة
  const key = reviewId || `${subject}|${grade}`;

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [offline, setOffline] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [running, setRunning] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      void rememberLabel(key, title);
      const prev = await loadAttempts(key);
      const res = await fetchQuestions(subject, grade, prev.length);
      if (!alive) return;
      setAttempts(prev);
      setQuestions(res.questions);
      setOffline(res.offline);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [subject, grade, key]);

  const q = questions[index];
  const used = attempts.length;
  const chosen = q ? answers[q.id] : undefined;
  const answered = typeof chosen === "number";

  const finish = async () => {
    const scored = scoreAttempt(questions, answers);
    const saved = await saveAttempt(key, { at: Date.now(), ...scored, answers });
    setAttempts(saved);
    setResult(scored);
    setRunning(false);
  };

  const card = (children: React.ReactNode) => (
    <View style={{ borderRadius: 4, borderWidth: 1, borderColor: T.lineStrong, backgroundColor: T.paper3, padding: 14, marginBottom: 10 }}>{children}</View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: T.paper }} contentContainerStyle={{ padding: 18, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingBottom: 12 }}>
        <Pressable onPress={onClose} accessibilityLabel="رجوع" style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
          <Ic name="arrow-right" size={15} color={T.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 9, fontWeight: "700", color: T.muted, textAlign: "right" }}>
            {result ? "النتيجة" : running ? `سؤال ${ar(index + 1)} من ${ar(questions.length)}` : "امتحان"}
          </Text>
          <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "900", color: T.ink, textAlign: "right" }}>{title}</Text>
        </View>
      </View>

      {loading ? <Text style={{ fontSize: 12, color: T.muted, textAlign: "center", marginTop: 20 }}>بنجهّز الامتحان…</Text> : null}

      {/* مفيش أسئلة للمادة دي: بنقولها صريح */}
      {!loading && questions.length === 0
        ? card(
            <View style={{ alignItems: "center", gap: 8, paddingVertical: 8 }}>
              <Ic name="file-text" size={24} color={T.brick} />
              <Text style={{ fontSize: 14, fontWeight: "900", color: T.ink, textAlign: "center" }}>مفيش أسئلة للمادة دي لسه</Text>
              <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.muted, textAlign: "center", lineHeight: 19 }}>
                {subject && grade ? `الأسئلة المتاحة دلوقتي في المنصة لمادة ${subject} — ${grade} بس. الباقي بيتضاف من المنصة.` : "الأسئلة بتتضاف من المنصة."}
              </Text>
            </View>,
          )
        : null}

      {offline && questions.length > 0
        ? (
          <View style={{ borderRadius: 4, borderWidth: 1, borderColor: T.lineStrong, backgroundColor: T.paper2, padding: 10, marginBottom: 10, flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
            <Ic name="wifi-off" size={14} color={T.brick} />
            <Text style={{ flex: 1, fontSize: 11, fontWeight: "700", color: T.ink2, textAlign: "right", lineHeight: 18 }}>
              مفيش نت — دي أسئلة المادة اللي اتنزّلت على جهازك قبل كده.
            </Text>
          </View>
        )
        : null}

      {/* البدء */}
      {!loading && questions.length > 0 && !running && !result
        ? card(
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 13, fontWeight: "800", color: T.ink, textAlign: "right" }}>
                {ar(questions.length)} سؤال · درجة لكل سؤال
              </Text>
              <Text style={{ fontSize: 11, fontWeight: "600", color: T.muted, textAlign: "right", lineHeight: 18 }}>
                معاك {ar(MAX_ATTEMPTS)} محاولات، استخدمت {ar(used)}. بعد كل إجابة بيظهر سبب الإجابة.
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
                  {used >= MAX_ATTEMPTS ? "خلصت المحاولات التلاتة" : used === 0 ? "ابدأ الامتحان" : `ابدأ المحاولة ${ar(used + 1)}`}
                </Text>
              </Pressable>
            </View>,
          )
        : null}

      {/* سؤال */}
      {running && q
        ? card(
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 9.5, fontWeight: "700", color: T.muted, textAlign: "right" }}>
                {[q.unit, q.page ? `صفحة ${ar(q.page)}` : ""].filter(Boolean).join(" · ") || "سؤال"}
              </Text>
              <Text style={{ fontSize: 13, fontWeight: "800", color: T.ink, textAlign: "right", lineHeight: 21 }}>{q.text}</Text>
              {q.choices.map((c, i) => {
                const picked = chosen === i;
                const right = answered && i === q.answer;
                const wrong = answered && picked && i !== q.answer;
                return (
                  <Pressable
                    key={`${q.id}-${i}`}
                    disabled={answered}
                    onPress={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                    style={{
                      flexDirection: "row-reverse",
                      alignItems: "center",
                      gap: 8,
                      padding: 11,
                      borderRadius: 4,
                      borderColor: right ? T.ok : wrong ? T.bad : picked ? T.lineStrong : T.line,
                      borderWidth: right || wrong ? 1.5 : 1,
                      backgroundColor: right ? T.okBg : wrong ? T.badBg : "transparent",
                    }}
                  >
                    <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: right ? T.ok : wrong ? T.bad : T.lineStrong, alignItems: "center", justifyContent: "center" }}>
                      {right ? <Ic name="check" size={10} color={T.ok} /> : wrong ? <Ic name="x" size={10} color={T.bad} /> : null}
                    </View>
                    <Text style={{ flex: 1, fontSize: 12, fontWeight: "600", color: T.ink, textAlign: "right" }}>{c}</Text>
                  </Pressable>
                );
              })}

              {/* السبب بعد الإجابة */}
              {answered && q.why ? (
                <View style={{ borderTopWidth: 1, borderTopColor: T.line, paddingTop: 8 }}>
                  <Text style={{ fontSize: 10, fontWeight: "800", color: T.brick, textAlign: "right", marginBottom: 3 }}>ليه؟</Text>
                  <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.ink2, textAlign: "right", lineHeight: 19 }}>{q.why}</Text>
                </View>
              ) : null}

              <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 4 }}>
                {index > 0 ? (
                  <Pressable onPress={() => setIndex((i) => Math.max(0, i - 1))} style={{ flex: 1, height: 40, borderRadius: 20, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 11.5, fontWeight: "800", color: T.ink }}>السابق</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  disabled={!answered}
                  onPress={() => (index + 1 >= questions.length ? void finish() : setIndex((i) => i + 1))}
                  style={{ flex: 1.3, height: 40, borderRadius: 20, backgroundColor: answered ? T.brick : T.paper2, alignItems: "center", justifyContent: "center", borderWidth: answered ? 0 : 1, borderColor: T.lineStrong }}
                >
                  <Text style={{ fontSize: 11.5, fontWeight: "900", color: answered ? T.coverInk : T.muted }}>
                    {index + 1 >= questions.length ? "سلّم الامتحان" : "التالي"}
                  </Text>
                </Pressable>
              </View>
            </View>,
          )
        : null}

      {/* النتيجة */}
      {result
        ? card(
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 22, fontWeight: "900", color: T.ink, textAlign: "center" }}>{ar(result.score)} / {ar(result.total)}</Text>
              <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.muted, textAlign: "center" }}>
                المحاولة {ar(attempts.length)} من {ar(MAX_ATTEMPTS)}
              </Text>
              <Pressable onPress={onClose} style={{ marginTop: 6, height: 42, borderRadius: 21, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "900", color: T.coverInk }}>تمام</Text>
              </Pressable>
            </View>,
          )
        : null}

      {attempts.length > 0 && !running
        ? (
          <View style={{ marginTop: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: "800", color: T.muted, textAlign: "right", marginBottom: 8 }}>محاولاتك</Text>
            {attempts.map((a, i) => (
              <View key={a.at} style={{ flexDirection: "row-reverse", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: T.line }}>
                <Text style={{ fontSize: 11.5, fontWeight: "700", color: T.ink }}>المحاولة {ar(i + 1)}</Text>
                <Text style={{ fontSize: 11.5, fontWeight: "900", color: T.brick }}>{ar(a.score)} / {ar(a.total)}</Text>
              </View>
            ))}
          </View>
        )
        : null}
    </ScrollView>
  );
}

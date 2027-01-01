import * as SecureStore from "expo-secure-store";
import { supabase } from "./supabase";

/**
 * الامتحانات — الشاشة والمنطق جاهزين، والأسئلة بتيجي من المنصة.
 * مفيش سؤال مكتوب في التطبيق: لو الجدول فاضي، الشاشة بتقول كده صريح.
 */
export type Difficulty = "easy" | "medium" | "hard";
export type Question = {
  id: string;
  kind: "mcq" | "essay";
  difficulty: Difficulty;
  text: string;
  choices?: string[];
  /** اختياري: مش بنستخدمه في العرض، ممكن ييجي مع السؤال */
  answer?: string | null;
  marks: number;
};

export type Attempt = {
  at: number;
  score: number;
  total: number;
  answers: Record<string, string>;
};

export const MAX_ATTEMPTS = 3;
const KEY = "mansitk_exam_attempts";

const ORDER: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

/** ترتيب الأسئلة سهل ← متوسط ← صعب */
export function orderQuestions(qs: Question[]): Question[] {
  return [...qs].sort((a, b) => (ORDER[a.difficulty] ?? 1) - (ORDER[b.difficulty] ?? 1));
}

/**
 * أسئلة امتحان مراجعة معيّنة من المنصة.
 * بيرجّع [] لو الجدول مش موجود أو فاضي — ومش بيخترع حاجة.
 */
export async function fetchExam(reviewId: string): Promise<Question[]> {
  try {
    const { data, error } = await supabase
      .from("exam_questions")
      .select("id,review_id,kind,difficulty,text,choices,marks")
      .eq("review_id", reviewId);
    if (error || !Array.isArray(data)) return [];
    return orderQuestions(
      data.map((r: any) => ({
        id: String(r.id),
        kind: r.kind === "essay" ? "essay" : "mcq",
        difficulty: (["easy", "medium", "hard"].includes(r.difficulty) ? r.difficulty : "medium") as Difficulty,
        text: String(r.text ?? ""),
        choices: Array.isArray(r.choices) ? r.choices.map(String) : undefined,
        marks: Number(r.marks ?? 1) || 1,
      })),
    );
  } catch {
    return [];
  }
}

type Store = Record<string, Attempt[]>;

async function readAll(): Promise<Store> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Store) : {};
  } catch {
    return {};
  }
}

export async function loadAttempts(reviewId: string): Promise<Attempt[]> {
  const all = await readAll();
  return all[reviewId] ?? [];
}

export async function saveAttempt(reviewId: string, attempt: Attempt): Promise<Attempt[]> {
  const all = await readAll();
  const list = [...(all[reviewId] ?? []), attempt].slice(-MAX_ATTEMPTS);
  all[reviewId] = list;
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(all));
  } catch {}
  return list;
}

/** كل المحاولات لكل المراجعات — لشاشة «امتحاناتي» */
export async function allAttempts(): Promise<{ reviewId: string; attempts: Attempt[] }[]> {
  const all = await readAll();
  return Object.entries(all)
    .filter(([, list]) => list.length > 0)
    .map(([reviewId, attempts]) => ({ reviewId, attempts }));
}

/** تصحيح الاختياري. المقالي بيتسجّل من غير علامة لحد ما يتصحح. */
export function scoreAttempt(questions: Question[], answers: Record<string, string>) {
  let score = 0;
  let total = 0;
  let essayPending = 0;
  for (const q of questions) {
    total += q.marks;
    if (q.kind === "essay") {
      essayPending += q.marks;
      continue;
    }
    const given = (answers[q.id] ?? "").trim();
    const right = (q.answer ?? "").trim();
    if (given && right && given === right) score += q.marks;
  }
  return { score, total, essayPending };
}

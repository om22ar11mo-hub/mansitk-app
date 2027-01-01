import * as SecureStore from "expo-secure-store";
import { supabase } from "./supabase";
import { cacheRead, cacheWrite } from "./offline";

/**
 * أسئلة الامتحان بتيجي من جدول `book_questions` الحقيقي في المنصة:
 * id, book_id, book_title, subject, grade, unit, page, question, choices (jsonb), answer (int), why
 * كله اختياري بإجابة واحدة وسبب. مفيش عمود صعوبة ولا مقالي في الجدول،
 * فالامتحان بيمشي بترتيب الوحدة والصفحة، ومفيش سؤال مكتوب في التطبيق.
 */
export type Question = {
  id: string;
  text: string;
  choices: string[];
  answer: number;
  why?: string | null;
  unit?: string | null;
  page?: number | null;
  bookTitle?: string | null;
};

export type Attempt = {
  at: number;
  score: number;
  total: number;
  answers: Record<string, number>;
};

export const MAX_ATTEMPTS = 3;
export const QUESTIONS_PER_EXAM = 10;
const KEY = "mansitk_exam_attempts";

function normalize(rows: any[]): Question[] {
  return rows
    .map((r) => {
      const choices = Array.isArray(r.choices) ? r.choices.map((c: any) => String(c)) : [];
      return {
        id: String(r.id),
        text: String(r.question ?? ""),
        choices,
        answer: Number(r.answer ?? -1),
        why: r.why ?? null,
        unit: r.unit ?? null,
        page: r.page ?? null,
        bookTitle: r.book_title ?? null,
      };
    })
    .filter((q) => q.text && q.choices.length >= 2 && q.answer >= 0 && q.answer < q.choices.length);
}

/**
 * أسئلة مادة+صف. الترتيب بالوحدة والصفحة زي ما هي في الجدول،
 * والمحاولة رقم `attempt` بتاخد شريحة مختلفة عشان مش نفس الأسئلة كل مرة.
 */
export type QuestionsResult = { questions: Question[]; offline: boolean };

/** آخر نسخة من أسئلة المادة اتحفظت على الجهاز — بتشتغل من غير نت. */
const qKey = (subject: string, grade: string) => `questions:${subject}|${grade}`;

export async function fetchQuestions(subject: string, grade: string, attempt = 0): Promise<QuestionsResult> {
  if (!subject || !grade) return { questions: [], offline: false };
  const cached = await cacheRead<Question[]>(qKey(subject, grade));
  const sliceOf = (all: Question[], offline: boolean): QuestionsResult => {
    if (all.length <= QUESTIONS_PER_EXAM) return { questions: all, offline };
    const start = (attempt * QUESTIONS_PER_EXAM) % all.length;
    const slice = all.slice(start, start + QUESTIONS_PER_EXAM);
    return { questions: slice.length ? slice : all.slice(0, QUESTIONS_PER_EXAM), offline };
  };
  try {
    const { data, error } = await supabase
      .from("book_questions")
      .select("id,book_title,subject,grade,unit,page,question,choices,answer,why")
      .eq("subject", subject)
      .eq("grade", grade)
      .order("unit", { ascending: true })
      .order("page", { ascending: true })
      .limit(400);
    if (error || !Array.isArray(data) || !data.length) {
      // مفيش نت: بنشتغل بآخر نسخة اتنزّلت على الجهاز
      return cached && cached.length ? sliceOf(cached, true) : { questions: [], offline: false };
    }
    const all = normalize(data);
    if (all.length) void cacheWrite(qKey(subject, grade), all);
    // شريحة مختلفة لكل محاولة، ولو خلصت الأسئلة بترجع من الأول
    return sliceOf(all, false);
  } catch {
    return cached && cached.length ? sliceOf(cached, true) : { questions: [], offline: false };
  }
}

/** كام سؤال متاح للمادة+الصف — للتغطية وللرسالة الفاضية */
export async function questionCount(subject: string, grade: string): Promise<number> {
  try {
    const { count } = await supabase
      .from("book_questions")
      .select("id", { count: "exact", head: true })
      .eq("subject", subject)
      .eq("grade", grade);
    return count ?? 0;
  } catch {
    return 0;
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

export async function loadAttempts(key: string): Promise<Attempt[]> {
  const all = await readAll();
  return all[key] ?? [];
}

export async function saveAttempt(key: string, attempt: Attempt): Promise<Attempt[]> {
  const all = await readAll();
  const list = [...(all[key] ?? []), attempt].slice(-MAX_ATTEMPTS);
  all[key] = list;
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(all));
  } catch {}
  return list;
}

export async function allAttempts(): Promise<{ key: string; attempts: Attempt[] }[]> {
  const all = await readAll();
  return Object.entries(all)
    .filter(([, list]) => list.length > 0)
    .map(([key, attempts]) => ({ key, attempts }));
}

export function scoreAttempt(questions: Question[], answers: Record<string, number>) {
  let score = 0;
  for (const q of questions) if (answers[q.id] === q.answer) score += 1;
  return { score, total: questions.length };
}

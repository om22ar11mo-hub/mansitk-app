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
  attemptNo?: number;
};

export const MAX_ATTEMPTS = 3;
export const QUESTIONS_PER_EXAM = 10;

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

/**
 * المحاولات بتتحفظ في الحساب (جدول exam_attempts في المنصة) وبتتقري منه الأول،
 * والجهاز بيفضل شايل نسخة كاش بتشتغل من غير نت. أول مرة بيدخل بحساب،
 * أي محاولات قديمة كانت على الجهاز بتترفع مرة واحدة.
 */
const KEY = "mansitk_exam_attempts";
const LABELS = "mansitk_exam_labels";
const MIGRATED = "mansitk_attempts_on_account";

async function userId(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.id ?? null;
  } catch {
    return null;
  }
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await SecureStore.getItemAsync(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(key: string, value: unknown) {
  try {
    await SecureStore.setItemAsync(key, JSON.stringify(value));
  } catch {}
}

const localAll = () => readJson<Store>(KEY, {});
const localWrite = (store: Store) => writeJson(KEY, store);

/** عنوان المراجعة بيتخزن محليًا عشان «امتحاناتي» تعرضه بدل الـid */
export async function rememberLabel(key: string, label: string) {
  const labels = await readJson<Record<string, string>>(LABELS, {});
  if (labels[key] === label) return;
  labels[key] = label;
  await writeJson(LABELS, labels);
}

export async function labelFor(key: string): Promise<string | null> {
  const labels = await readJson<Record<string, string>>(LABELS, {});
  return labels[key] ?? null;
}

function rowToAttempt(r: any): Attempt {
  return {
    at: Date.parse(String(r.created_at ?? "")) || Date.now(),
    score: Number(r.score ?? 0),
    total: Number(r.total ?? 0),
    answers: (r.answers && typeof r.answers === "object" ? r.answers : {}) as Record<string, number>,
    attemptNo: Number(r.attempt_no ?? 0) || undefined,
  };
}

/** محاولات مراجعة واحدة: من الحساب الأول، ولو مفيش نت من الكاش على الجهاز. */
export async function loadAttempts(key: string): Promise<Attempt[]> {
  await migrateLocalAttempts();
  const cached = (await localAll())[key] ?? [];
  const me = await userId();
  if (!me) return cached;
  try {
    const { data, error } = await supabase
      .from("exam_attempts")
      .select("answers,score,total,attempt_no,created_at")
      .eq("user_id", me)
      .eq("review_id", key)
      .order("created_at", { ascending: true })
      .limit(MAX_ATTEMPTS);
    if (error || !Array.isArray(data)) return cached;
    const rows = data.map(rowToAttempt);
    const store = await localAll();
    store[key] = rows;
    await localWrite(store);
    return rows;
  } catch {
    return cached;
  }
}

/** بيحفظ المحاولة على الجهاز وعلى الحساب (لو فيه نت)، وبيرجّع القايمة المحدّثة. */
export async function saveAttempt(key: string, attempt: Attempt): Promise<Attempt[]> {
  const store = await localAll();
  const list = [...(store[key] ?? []), attempt].slice(-MAX_ATTEMPTS);
  store[key] = list;
  await localWrite(store);

  const me = await userId();
  if (me) {
    try {
      await supabase.from("exam_attempts").insert({
        user_id: me,
        review_id: key,
        answers: attempt.answers,
        score: attempt.score,
        total: attempt.total,
        attempt_no: attempt.attemptNo ?? list.length,
      });
    } catch {}
  }
  return list;
}

/** المحاولات القديمة اللي كانت على الجهاز بس بتترفع مرة واحدة لأول دخول بحساب. */
export async function migrateLocalAttempts(): Promise<void> {
  const done = await SecureStore.getItemAsync(MIGRATED);
  if (done === "1") return;
  const me = await userId();
  if (!me) return;
  const store = await localAll();
  const keys = Object.keys(store);
  if (!keys.length) {
    await SecureStore.setItemAsync(MIGRATED, "1").catch(() => {});
    return;
  }
  try {
    for (const key of keys) {
      const local = store[key] ?? [];
      if (!local.length) continue;
      const { data, error } = await supabase
        .from("exam_attempts")
        .select("id")
        .eq("user_id", me)
        .eq("review_id", key)
        .limit(1);
      if (error) return; // مفيش نت — بنحاول تاني بعدين
      if (Array.isArray(data) && data.length) continue;
      const rows = local.map((a, i) => ({
        user_id: me,
        review_id: key,
        answers: a.answers ?? {},
        score: a.score,
        total: a.total,
        attempt_no: a.attemptNo ?? i + 1,
      }));
      const { error: insErr } = await supabase.from("exam_attempts").insert(rows);
      if (insErr) return;
    }
    await SecureStore.setItemAsync(MIGRATED, "1").catch(() => {});
  } catch {}
}

/** كل المحاولات — للحساب الأول، والكاش لو مفيش نت. */
export async function allAttempts(): Promise<{ key: string; label?: string; attempts: Attempt[] }[]> {
  await migrateLocalAttempts();
  const store = await localAll();
  const labels = await readJson<Record<string, string>>(LABELS, {});
  const me = await userId();
  if (me) {
    try {
      const { data, error } = await supabase
        .from("exam_attempts")
        .select("review_id,answers,score,total,attempt_no,created_at")
        .eq("user_id", me)
        .order("created_at", { ascending: true })
        .limit(200);
      if (!error && Array.isArray(data)) {
        const grouped: Store = {};
        for (const row of data) {
          const key = String(row.review_id ?? "");
          if (!key) continue;
          grouped[key] = [...(grouped[key] ?? []), rowToAttempt(row)].slice(-MAX_ATTEMPTS);
        }
        await localWrite({ ...store, ...grouped });
        return Object.entries(grouped)
          .filter(([, list]) => list.length > 0)
          .map(([key, attempts]) => ({ key, label: labels[key], attempts }));
      }
    } catch {}
  }
  return Object.entries(store)
    .filter(([, list]) => list.length > 0)
    .map(([key, attempts]) => ({ key, label: labels[key], attempts }));
}

export function scoreAttempt(questions: Question[], answers: Record<string, number>) {
  let score = 0;
  for (const q of questions) if (answers[q.id] === q.answer) score += 1;
  return { score, total: questions.length };
}

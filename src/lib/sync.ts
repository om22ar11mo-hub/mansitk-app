import { supabase } from "./supabase";
import { outboxMark, outboxPending } from "./db";

/**
 * تنفيذ طابور الكتابات اللي اتسجّلت والتطبيق أوفلاين.
 * نجاح → done، فشل مؤقت → backoff، فشل متكرر → failed (بيظهر للمستخدم).
 */
export async function flushOutbox(): Promise<number> {
  const rows = await outboxPending();
  let done = 0;
  for (const row of rows) {
    try {
      if (row.type === "profile.name") {
        const p = JSON.parse(row.payload) as { id: string; name: string };
        const { error } = await supabase.from("profiles").update({ name: p.name }).eq("id", p.id);
        if (error) throw error;
      }
      await outboxMark(row.id, "done", row.attempts + 1, 0);
      done++;
    } catch {
      const attempts = row.attempts + 1;
      const backoff = Math.min(60 * 60 * 1000, Math.pow(2, attempts) * 5000);
      await outboxMark(row.id, attempts >= 5 ? "failed" : "pending", attempts, Date.now() + backoff);
    }
  }
  return done;
}

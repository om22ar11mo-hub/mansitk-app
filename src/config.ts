// كل الإعدادات اللي بتفرق بين التطبيق والموقع في مكان واحد.
export const API_BASE = "https://www.mansitk.workers.dev";

// نفس مشروع Supabase اللي الموقع بيستخدمه، ونفس المفتاح اللي بيتحمّل في المتصفح.
export const SUPABASE_URL = "https://smpgmphafkkaowdjwagn.supabase.co";
export const SUPABASE_KEY = "sb_publishable_tVHTMiWQvjJlmwp63XI1fQ_olVFYcQO";

/**
 * الطالب بيدخل برقمه، والمنصة بتحوّله لإيميل داخلي ثابت.
 * نفس القاعدة الحرفية اللي في الموقع (src/lib/consts.ts → phoneToEmail).
 */
export function phoneToEmail(phone: string): string {
  return `s${phone.replace(/\D/g, "")}@ibda2.app`;
}

/**
 * الطالب ممكن يكتب رقمه بأشكال مختلفة (01xxxxxxxxx أو +201xxxxxxxxx أو 201xxxxxxxxx).
 * المنصة بتخزّن الإيميل من الأرقام زي ما هي، فلو الرقم اتبعت بصيغة تانية
 * الدخول بيفشل. دي بترجّع الصيغة المحلية المتوقعة.
 */
export function normalizePhone(digits: string): string {
  if (digits.length === 12 && digits.startsWith("20")) return "0" + digits.slice(2);
  if (digits.length === 10 && digits.startsWith("1")) return "0" + digits;
  return digits;
}

export const GRADES = ["الصف الأول الثانوي", "الصف الثاني الثانوي", "الصف الثالث الثانوي"];
export const BOOK_TYPES = ["البكالوريا", "الثانوية العامة", "الأزهر"];
export const MATERIAL_TYPES = ["كتاب", "مراجعة", "ملخص", "تقييمات أسبوعية", "تقييمات الوزارة", "ملفات امتحانية"];

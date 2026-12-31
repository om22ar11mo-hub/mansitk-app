import React, { useEffect, useState } from "react";
import { Alert, Linking } from "react-native";
import * as Updates from "expo-updates";
import { supabase } from "../lib/supabase";
import { DownloadedBook, listDownloads } from "../lib/downloads";
import { ensurePermission } from "../lib/notify";
import { useTheme } from "../theme";
import { API_BASE } from "../config";
import { outboxAdd } from "../lib/db";
import { flushOutbox } from "../lib/sync";
import AccountView, { AccountData } from "./AccountView";
import { alertDialog } from "../ui/dialog";

const AVATARS = [
  "https://www.mansitk.workers.dev/assets/avatar-1-B1GbKKSu.png",
  "https://www.mansitk.workers.dev/assets/avatar-2-BYriiTY7.png",
  "https://www.mansitk.workers.dev/assets/avatar-3-DlUSCTYv.png",
];

type Profile = {
  name?: string | null;
  grade?: string | null;
  track?: string | null;
  study_path?: string | null;
  elective?: string | null;
  city?: string | null;
  phone?: string | null;
};

export default function Settings({ onOpenLibrary, onSupport }: { onOpenLibrary?: () => void; onSupport?: () => void }) {
  const { themeId, setTheme } = useTheme();
  const [profile, setProfile] = useState<Profile>({});
  const [email, setEmail] = useState("");
  const [downloads, setDownloads] = useState<DownloadedBook[]>([]);
  const [uid, setUid] = useState("");
  const [lang, setLang] = useState("عربي");
  const [religion, setReligion] = useState("مسلم");

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (user) {
        setUid(user.id);
        setEmail(user.email ?? "");
        const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
        const p = (data ?? {}) as Profile;
        setProfile(p);

      }
      setDownloads(await listDownloads());
    })();
  }, []);

  const phone = profile.phone ?? (email.startsWith("s") && email.includes("@ibda2.app") ? email.slice(1, email.indexOf("@")) : "");
  const name = profile.name ?? "طالب";
  const data: AccountData = {
    notice: { variant: "announcement", tag: "إعلان مهم", time: "منصتك · دلوقتي", title: "إعلان جديد من الإدارة", subject: "" },
    name,
    initial: name.replace("أ.", "").trim().slice(0, 1) || "أ",
    phone: phone || "—",
    grade: profile.grade ?? "—",
    track: [profile.study_path, profile.track, profile.elective].filter(Boolean).join(" • ") || "—",
    lang: `لغة الدراسة: ${lang} · الديانة: ${religion}`,
    id: uid.slice(0, 8),
    email,
    downloads: downloads.map((d) => ({ title: d.title, size: d.subject ?? "" })),
    avatars: AVATARS,
    themeId,
  };

  const sendCode = async () => {
    if (!email.trim()) return alertDialog("الإيميل مطلوب", "اكتب إيميلك الأول.");
    try {
      const res = await fetch(`${API_BASE}/api/app/password-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error ?? "مقدرتش أبعت الكود");
      alertDialog("تم", "بعتنالك كود على الإيميل.");
    } catch (e: any) {
      alertDialog("مش قادر أبعت", e?.message ?? "حاول تاني.");
    }
  };

  const rename = async (next: string) => {
    if (!next.trim() || !uid) return;
    const name = next.trim();
    // بنعدّل محليًا فورًا، ولو النت واقع بنحط التغيير في الطابور
    setProfile((p) => ({ ...p, name }));
    try {
      const { error } = await supabase.from("profiles").update({ name }).eq("id", uid);
      if (error) throw error;
      alertDialog("تم", "الاسم اتغيّر.");
    } catch {
      await outboxAdd(`name-${uid}-${Date.now()}`, "profile.name", { id: uid, name });
      alertDialog("اتحفظ على الجهاز", "النت مش متاح دلوقتي — الاسم هيتزامن أول ما يرجع.");
      void flushOutbox();
    }
  };

  return (
    <AccountView
      data={data}
      onSendCode={sendCode}
      onPickTheme={setTheme}
      onChangeLang={() => setLang((v) => (v === "عربي" ? "إنجليزي" : "عربي"))}
      onChangeReligion={() => setReligion((v) => (v === "مسلم" ? "مسيحي" : "مسلم"))}
      onSaveLang={() => alertDialog("مش متاح دلوقتي", "حفظ لغة الدراسة والديانة هيتفتح في التحديث الجاي.")}
      onOpenLibrary={onOpenLibrary}
      onRename={rename}
      onPickAvatar={() => alertDialog("الصور الجاهزة", "هتتفعّل مع رفع الصور في التحديث الجاي.")}
      onUploadPhoto={() => alertDialog("رفع صورة", "محتاج صلاحية الصور والتخزين — هيتضاف بعدين.")}
      onSupport={onSupport}
      onWhatsApp={(p) => Linking.openURL(`https://wa.me/2${p.replace(/^0/, "")}`)}
      onInstall={() => Linking.openURL("https://www.mansitk.workers.dev/app/mansitk.apk")}
      onStudyData={() => alertDialog("بياناتي الدراسية", "هتيجي في التحديث الجاي.")}
      onDhikr={() => alertDialog("تذكير بالذكر", "هيتظبط مع الإشعارات.")}
      onCheckUpdate={async () => {
        try {
          const r = await Updates.checkForUpdateAsync();
          if (r.isAvailable) {
            await Updates.fetchUpdateAsync();
            alertDialog("تحديث", "نزّلنا تحديث — هيفتح لما تقفل التطبيق وتفتحه تاني.");
          } else alertDialog("تحديث", "إنت على آخر نسخة.");
        } catch {
          alertDialog("تحديث", "مش قادر أتحقق دلوقتي.");
        }
      }}
      onEnableNotifications={async () => {
        const ok = await ensurePermission();
        alertDialog("الإشعارات", ok ? "الإشعارات اتفعّلت." : "لازم تسمح بالإشعارات من إعدادات الجهاز.");
      }}
      onLogout={() =>
        alertDialog("تسجيل الخروج", "هترجع لشاشة الدخول. الكتب المحمّلة هتفضل على الجهاز.", [
          { text: "إلغاء", style: "cancel" },
          { text: "اخرج", style: "destructive", onPress: () => void supabase.auth.signOut() },
        ])
      }
    />
  );
}

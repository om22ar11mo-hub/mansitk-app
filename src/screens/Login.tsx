import React, { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { API_BASE, GRADES, normalizePhone, phoneToEmail } from "../config";
import { supabase } from "../lib/supabase";
import { T, F, shadowCard } from "../parity";

const TRACKS = [
  "مسار الطب وعلوم الحياة",
  "مسار الهندسة وعلوم الحاسب",
  "مسار إدارة الأعمال",
  "مسار الفنون والآداب",
  "مسار الرياضة",
];

type Mode = "login" | "signup" | "reset";

/** الدخول — نفس شكل صفحة الدخول في المنصة: الشعار، التابات، والكارت. */
export default function Login() {
  const [mode, setMode] = useState<Mode>("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(GRADES[1]);
  const [track, setTrack] = useState(TRACKS[1]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setNotice(null);
  };

  const digitsOf = () => phone.replace(/\D/g, "");

  /** دخول بحساب موجود — نفس قاعدة المنصة: الرقم بيتحوّل لإيميل داخلي. */
  const signIn = async () => {
    const digits = digitsOf();
    if (digits.length < 10) return setError("اكتب رقم التليفون كامل");
    if (!password) return setError("اكتب كلمة السر");
    setBusy(true);
    setError(null);

    const candidates = [digits, normalizePhone(digits)].filter((v, i, a) => a.indexOf(v) === i);
    let authError: any = null;
    for (const candidate of candidates) {
      const { error: e } = await supabase.auth.signInWithPassword({ email: phoneToEmail(candidate), password });
      if (!e) { authError = null; break; }
      authError = e;
    }
    setBusy(false);
    if (authError) {
      setError(authError.message.includes("Invalid login") ? "الرقم أو كلمة السر غلط" : authError.message);
    }
  };

  /** حساب جديد — الـendpoint بيرجّع جلسة جاهزة، فبندخل بيها على طول. */
  const signUp = async () => {
    const digits = normalizePhone(digitsOf());
    if (!name.trim()) return setError("اكتب اسمك");
    if (digits.length !== 11 || !digits.startsWith("01")) return setError("الرقم لازم ١١ رقم ويبدأ بـ01");
    if (password.length < 6) return setError("كلمة السر ٦ حروف على الأقل");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/app/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: digits, grade, track, password }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setError("الرقم ده متسجل قبل كده — جرّب تدخل بيه.");
      } else if (!res.ok) {
        setError(body?.error ?? body?.message ?? `تعذّر إنشاء الحساب (${res.status})`);
      } else if (body?.session?.access_token && body?.session?.refresh_token) {
        const { error: e } = await supabase.auth.setSession({
          access_token: body.session.access_token,
          refresh_token: body.session.refresh_token,
        });
        if (e) setError(e.message);
      } else {
        setNotice("اتعمل الحساب. سجّل دخولك بنفس الرقم وكلمة السر.");
        setMode("login");
      }
    } catch (e: any) {
      setError(e?.message ?? "مفيش نت؟ جرّب تاني.");
    } finally {
      setBusy(false);
    }
  };

  /** استعادة كلمة السر — السيرفر بيرد بثلاث حالات. */
  const resetPassword = async () => {
    const digits = normalizePhone(digitsOf());
    if (digits.length !== 11 || !digits.startsWith("01")) return setError("الرقم لازم ١١ رقم ويبدأ بـ01");
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/app/password-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: digits }),
      });
      if (res.status === 404) {
        setError("الرقم ده مش مسجل عندنا. اعمل حساب جديد.");
      } else if (!res.ok) {
        setError(`تعذّر إرسال الطلب (${res.status})`);
      } else {
        const body = await res.json().catch(() => ({}));
        setNotice(
          body?.mode === "admin_request"
            ? "طلبك وصل للإدارة وهيتواصلوا معاك."
            : `بعتنالك لينك استعادة على ${body?.email ?? "بريدك"} — افتحه وغيّر كلمة السر.`,
        );
      }
    } catch (e: any) {
      setError(e?.message ?? "مفيش نت؟ جرّب تاني.");
    } finally {
      setBusy(false);
    }
  };

  const submit = () => (mode === "login" ? signIn() : mode === "signup" ? signUp() : resetPassword());

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: "transparent" }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 40, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: "center", gap: 12 }}>
          <Text style={{ fontFamily: F.display, fontSize: 34, color: T.teal }}>منصتك</Text>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6, borderWidth: 1, borderColor: T.brick, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 }}>
            <Feather name="download" size={14} color={T.brick} />
            <Text style={{ fontFamily: F.xbold, fontSize: 12.5, color: T.brick }}>ثبت التطبيق</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row-reverse", backgroundColor: T.surface, borderRadius: 999, padding: 4, marginTop: 22, borderWidth: 1, borderColor: T.border }}>
          {([["login", "تسجيل الدخول"], ["signup", "إنشاء حساب"]] as [Mode, string][]).map(([m, label]) => {
            const on = mode === m;
            return (
              <Pressable key={m} onPress={() => switchMode(m)} style={{ flex: 1, borderRadius: 999, paddingVertical: 10, alignItems: "center", backgroundColor: on ? T.card : "transparent" }}>
                <Text style={{ fontFamily: on ? F.xbold : F.bold, fontSize: 13.5, color: on ? T.ink : T.inkSoft }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[{ backgroundColor: T.card, borderRadius: 20, padding: 18, marginTop: 14, gap: 12 }, shadowCard]}>
          <Text style={{ fontFamily: F.xbold, fontSize: 16, color: T.ink, textAlign: "right" }}>
            {mode === "login" ? "دخول" : mode === "signup" ? "حساب جديد" : "استعادة كلمة السر"}
          </Text>

          {mode === "signup" && (
            <Field value={name} onChange={setName} placeholder="اسمك" />
          )}

          <Field value={phone} onChange={setPhone} placeholder="رقم التليفون" keyboard="phone-pad" />

          {mode !== "reset" && (
            <View style={{ height: 48, borderRadius: 12, borderWidth: 1, borderColor: T.inputBorder, flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 12 }}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="كلمة المرور"
                placeholderTextColor={T.placeholder}
                secureTextEntry={!showPass}
                style={{ flex: 1, fontFamily: F.semi, fontSize: 14, color: T.ink, textAlign: "right", paddingVertical: 0 }}
              />
              <Pressable onPress={() => setShowPass((v) => !v)} hitSlop={8}>
                <Feather name={showPass ? "eye-off" : "eye"} size={17} color={T.inkSoft} />
              </Pressable>
            </View>
          )}

          {mode === "signup" && (
            <>
              <Picker label="الصف" value={grade} onPress={() => setGrade(GRADES[(GRADES.indexOf(grade) + 1) % GRADES.length])} />
              <Picker label="المسار" value={track} onPress={() => setTrack(TRACKS[(TRACKS.indexOf(track) + 1) % TRACKS.length])} />
            </>
          )}

          {!!error && <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.brick, textAlign: "right" }}>{error}</Text>}
          {!!notice && <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.teal, textAlign: "right" }}>{notice}</Text>}

          <Pressable onPress={submit} disabled={busy} style={[{ backgroundColor: T.brick, borderRadius: 12, minHeight: 48, alignItems: "center", justifyContent: "center", opacity: busy ? 0.7 : 1 }, shadowCard]}>
            {busy ? <ActivityIndicator color={T.onBrick} /> : (
              <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.onBrick }}>
                {mode === "login" ? "دخول" : mode === "signup" ? "إنشاء الحساب" : "ابعت الطلب"}
              </Text>
            )}
          </Pressable>

          {mode === "login" && (
            <Pressable onPress={() => switchMode("reset")} style={{ alignItems: "center" }}>
              <Text style={{ fontFamily: F.bold, fontSize: 12.5, color: T.brick }}>نسيت كلمة السر؟</Text>
            </Pressable>
          )}
          {mode !== "login" && (
            <Pressable onPress={() => switchMode("login")} style={{ alignItems: "center" }}>
              <Text style={{ fontFamily: F.bold, fontSize: 12.5, color: T.teal }}>رجوع لتسجيل الدخول</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ value, onChange, placeholder, keyboard }: { value: string; onChange: (v: string) => void; placeholder: string; keyboard?: any }) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={T.placeholder}
      keyboardType={keyboard}
      style={{ height: 48, borderRadius: 12, borderWidth: 1, borderColor: T.inputBorder, paddingHorizontal: 12, fontFamily: F.semi, fontSize: 14, color: T.ink, textAlign: "right" }}
    />
  );
}

function Picker({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ height: 44, borderRadius: 12, borderWidth: 1, borderColor: T.inputBorder, paddingHorizontal: 12, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
      <Text style={{ fontFamily: F.semi, fontSize: 13, color: T.ink }}>{value}</Text>
      <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft }}>{label}</Text>
    </Pressable>
  );
}

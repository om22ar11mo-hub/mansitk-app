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

type Mode = "login" | "signup" | "reset" | "code";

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
  const [code, setCode] = useState("");
  const [newPass, setNewPass] = useState("");
  const [newPass2, setNewPass2] = useState("");
  const [masked, setMasked] = useState<string | null>(null);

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

  /** استعادة كلمة السر — خطوة ١: نطلب كود على الإيميل المتحقق. */
  const requestCode = async () => {
    const id = phone.trim();
    if (!id) return setError("اكتب رقمك أو إيميلك");
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/app/password-reset/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: id }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 404) setError("الرقم/الإيميل ده مش مسجل عندنا.");
      else if (res.status === 409 || body?.error === "no_verified_email")
        setError("مفيش إيميل متحقق على الحساب ده. افتح «حسابي» على المنصة وأضف إيميلك وأكّده، وبعدها جرّب تاني.");
      else if (res.status === 503 || body?.error === "email_unavailable")
        setError("الإرسال مش متاح دلوقتي، جرّب بعد شوية.");
      else if (!res.ok) setError(body?.error === "rate_limited" ? "طلبت كود كتير — استنى دقيقة وجرّب." : "مش قادر أبعت الكود دلوقتي.");
      else {
        setMasked(body?.email ?? null);
        setMode("code");
        setNotice(body?.email ? `بعتنالك كود على ${body.email}` : "بعتنالك كود على إيميلك المتحقق.");
      }
    } catch {
      setError("مفيش نت؟ جرّب تاني.");
    } finally {
      setBusy(false);
    }
  };

  /** خطوة ٢: الكود + كلمة السر الجديدة، في نفس الصفحة. */
  const confirmCode = async () => {
    if (code.trim().length < 4) return setError("اكتب الكود اللي وصلك");
    if (newPass.length < 6) return setError("كلمة السر ٦ حروف على الأقل");
    if (newPass !== newPass2) return setError("كلمتين السر مش زي بعض");
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/app/password-reset/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: phone.trim(), code: code.trim(), password: newPass }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 410 || body?.error === "expired_code") setError("الكود انتهت صلاحيته — اطلب كود جديد.");
      else if (res.status === 400 || body?.error === "bad_code") setError("الكود غلط. راجع الرسالة وجرّب تاني.");
      else if (res.status === 422 || body?.error === "weak_password") setError("كلمة السر ضعيفة — خليها ٦ حروف أو أكتر.");
      else if (!res.ok) setError("مش قادر أغيّر كلمة السر دلوقتي.");
      else {
        setMode("login");
        setPassword(newPass);
        setCode("");
        setNewPass("");
        setNewPass2("");
        setNotice("اتغيرت كلمة السر — ادخل بيها.");
      }
    } catch {
      setError("مفيش نت؟ جرّب تاني.");
    } finally {
      setBusy(false);
    }
  };

  const submit = () => (mode === "login" ? signIn() : mode === "signup" ? signUp() : mode === "reset" ? requestCode() : confirmCode());

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: T.cream }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingTop: 40, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontFamily: F.display, fontSize: 40, lineHeight: 52, color: T.creamText }}>منصتك</Text>
            <Text style={{ fontFamily: F.body, fontSize: 13, color: T.creamText, opacity: 0.7 }}>ادخل وكمّل من مكانك</Text>
          </View>

          <View style={[{ marginTop: 22, borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 16 }, shadowCard]}>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="رقم الموبايل أو الإيميل"
              placeholderTextColor={T.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              style={{ height: 48, borderRadius: 14, borderWidth: 1, borderColor: T.border, backgroundColor: T.surface, paddingHorizontal: 14, fontFamily: F.body, fontSize: 14, color: T.ink, textAlign: "right" }}
            />

            {mode === "code" && (
              <>
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  placeholder="الكود اللي وصلك"
                  placeholderTextColor={T.placeholder}
                  keyboardType="number-pad"
                  style={{ marginTop: 10, height: 48, borderRadius: 14, borderWidth: 1, borderColor: T.border, backgroundColor: T.surface, paddingHorizontal: 14, fontFamily: F.body, fontSize: 14, color: T.ink, textAlign: "right" }}
                />
                <TextInput
                  value={newPass}
                  onChangeText={setNewPass}
                  placeholder="كلمة السر الجديدة"
                  placeholderTextColor={T.placeholder}
                  secureTextEntry
                  style={{ marginTop: 10, height: 48, borderRadius: 14, borderWidth: 1, borderColor: T.border, backgroundColor: T.surface, paddingHorizontal: 14, fontFamily: F.body, fontSize: 14, color: T.ink, textAlign: "right" }}
                />
                <TextInput
                  value={newPass2}
                  onChangeText={setNewPass2}
                  placeholder="تأكيد كلمة السر"
                  placeholderTextColor={T.placeholder}
                  secureTextEntry
                  style={{ marginTop: 10, height: 48, borderRadius: 14, borderWidth: 1, borderColor: T.border, backgroundColor: T.surface, paddingHorizontal: 14, fontFamily: F.body, fontSize: 14, color: T.ink, textAlign: "right" }}
                />
              </>
            )}

            {mode === "login" && (
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="كلمة السر"
                placeholderTextColor={T.placeholder}
                secureTextEntry={!showPass}
                style={{ marginTop: 10, height: 48, borderRadius: 14, borderWidth: 1, borderColor: T.border, backgroundColor: T.surface, paddingHorizontal: 14, fontFamily: F.body, fontSize: 14, color: T.ink, textAlign: "right" }}
              />
            )}

            {!!error && <Text style={{ marginTop: 10, fontFamily: F.bold, fontSize: 12, color: T.red, textAlign: "right" }}>{error}</Text>}
            {!!notice && <Text style={{ marginTop: 10, fontFamily: F.bold, fontSize: 12, color: T.brick, textAlign: "right" }}>{notice}</Text>}

            <Pressable
              onPress={mode === "login" ? submit : submit}
              disabled={busy}
              style={{ marginTop: 14, height: 50, borderRadius: 14, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}
            >
              {busy ? <ActivityIndicator color={T.onBrick} /> : (
                <Text style={{ fontFamily: F.xbold, fontSize: 16, color: T.onBrick }}>
                  {mode === "login" ? "دخول" : mode === "reset" ? "ابعت الكود" : "احفظ كلمة السر"}
                </Text>
              )}
            </Pressable>

            <Pressable onPress={() => { setMode(mode === "login" ? "reset" : "login"); setError(null); setNotice(null); setCode(""); setNewPass(""); setNewPass2(""); }} style={{ marginTop: 14, alignItems: "center" }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.brick }}>
                {mode === "login" ? "نسيت كلمة السر؟" : "رجوع للدخول"}
              </Text>
            </Pressable>
          </View>

          <Pressable onPress={() => { setMode("signup"); setError(null); }} style={{ marginTop: 18, alignItems: "center" }}>
            <Text style={{ fontFamily: F.body, fontSize: 12.5, color: T.creamText, opacity: 0.75 }}>معندكش حساب؟ اعمل حساب جديد</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

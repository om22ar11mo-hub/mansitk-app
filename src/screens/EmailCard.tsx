import React, { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { T, F, shadowCard } from "../parity";
import { AccountEmailApi, accountEmailApi, emailErrorText } from "../lib/accountEmail";

/**
 * إيميل الاستعادة جوه «حسابي»: بيبان مقنّع لو موجود، ولو مفيش بندخّله
 * ونتأكد بكود ٦ أرقام. كل الأخطاء بتيجي من السيرفر وبتتعرض بنص عربي مفهوم.
 */
export default function EmailCard({ api = accountEmailApi }: { api?: AccountEmailApi }) {
  const [state, setState] = useState<{ email: string | null; verified: boolean } | null>(null);
  const [mode, setMode] = useState<"idle" | "edit" | "code">("idle");
  const [value, setValue] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    let alive = true;
    api
      .get()
      .then((s) => alive && setState(s))
      .catch(() => alive && setState({ email: null, verified: false }));
    return () => {
      alive = false;
    };
  }, [api]);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const refresh = async () => {
    try {
      setState(await api.get());
    } catch {
      /* بيسيب الحالة اللي كانت */
    }
  };

  const send = async () => {
    const email = value.trim();
    if (!email || busy) return;
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await api.start(email);
      setMode("code");
      setCode("");
      setWait(60);
      setNote("بعتنالك كود ٦ أرقام على الإيميل. الكود صالح ١٠ دقايق.");
    } catch (e) {
      setError(emailErrorText(e));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    const c = code.trim();
    if (c.length !== 6 || busy) {
      if (c.length !== 6) setError("الكود ٦ أرقام.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.confirm(value.trim(), c);
      await refresh();
      setMode("idle");
      setValue("");
      setCode("");
      setNote("الإيميل اتأكد ✓ — استعادة كلمة السر بقت على الإيميل ده.");
    } catch (e) {
      setError(emailErrorText(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await api.remove();
      await refresh();
      setMode("idle");
      setValue("");
      setNote("شيلنا الإيميل. تقدر تضيف واحد تاني في أي وقت.");
    } catch (e) {
      setError(emailErrorText(e));
    } finally {
      setBusy(false);
    }
  };

  const has = Boolean(state?.email);

  return (
    <View style={[{ marginTop: 16, borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 14 }, shadowCard]}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
        <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
          <Feather name="mail" size={18} color={T.brick} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 14.5, lineHeight: 24, color: T.ink, textAlign: "right" }}>إيميل الاستعادة</Text>
          <Text style={{ fontFamily: F.body, fontSize: 11.5, lineHeight: 18, color: T.inkSoft, textAlign: "right" }}>
            {has ? "لو نسيت كلمة السر، الكود بيتبعت عليه." : "ضيف إيميلك عشان تقدر ترجّع كلمة السر لوحدك."}
          </Text>
        </View>
      </View>

      {state === null && (
        <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right", marginTop: 10 }}>بنجيب بيانات الإيميل…</Text>
      )}

      {state !== null && mode === "idle" && (
        <View style={{ marginTop: 12, gap: 10 }}>
          {has ? (
            <>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
                <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.bold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>{state?.email}</Text>
                {state?.verified && (
                  <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 4, backgroundColor: "rgba(29,85,87,0.12)", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
                    <Feather name="check" size={11} color={T.teal} />
                    <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.teal }}>متأكد</Text>
                  </View>
                )}
              </View>
              <View style={{ flexDirection: "row-reverse", gap: 8 }}>
                <Pressable onPress={() => { setMode("edit"); setValue(""); setError(null); setNote(null); }} style={{ flex: 1, minHeight: 42, borderRadius: 12, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.onBrick }}>تغيير</Text>
                </Pressable>
                <Pressable onPress={remove} disabled={busy} style={{ flex: 1, minHeight: 42, borderRadius: 12, borderWidth: 1, borderColor: T.border, backgroundColor: T.cream, alignItems: "center", justifyContent: "center", opacity: busy ? 0.5 : 1 }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.red }}>شيل</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Pressable onPress={() => { setMode("edit"); setError(null); setNote(null); }} style={{ minHeight: 44, borderRadius: 12, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.onBrick }}>ضيف إيميل للاستعادة</Text>
            </Pressable>
          )}
        </View>
      )}

      {mode !== "idle" && (
        <View style={{ marginTop: 12, gap: 8 }}>
          <TextInput
            value={mode === "code" ? value : value}
            onChangeText={setValue}
            editable={mode === "edit"}
            placeholder="example@gmail.com"
            placeholderTextColor={T.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={{ height: 44, borderRadius: 12, borderWidth: 1, borderColor: T.inputBorder, backgroundColor: T.cream, paddingHorizontal: 12, fontFamily: F.semi, fontSize: 13.5, color: T.ink, textAlign: "left", writingDirection: "ltr" }}
          />
          {mode === "code" && (
            <TextInput
              value={code}
              onChangeText={(v) => setCode(v.replace(/[^0-9]/g, "").slice(0, 6))}
              placeholder="الكود ٦ أرقام"
              placeholderTextColor={T.placeholder}
              keyboardType="number-pad"
              maxLength={6}
              style={{ height: 44, borderRadius: 12, borderWidth: 1, borderColor: T.inputBorder, backgroundColor: T.cream, paddingHorizontal: 12, fontFamily: F.xbold, fontSize: 17, letterSpacing: 6, color: T.ink, textAlign: "center" }}
            />
          )}
          <View style={{ flexDirection: "row-reverse", gap: 8 }}>
            <Pressable
              onPress={mode === "edit" ? send : confirm}
              disabled={busy}
              style={{ flex: 1, minHeight: 44, borderRadius: 12, backgroundColor: T.brick, alignItems: "center", justifyContent: "center", opacity: busy ? 0.5 : 1 }}
            >
              <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.onBrick }}>{busy ? "لحظة…" : mode === "edit" ? "ابعت الكود" : "تأكيد"}</Text>
            </Pressable>
            {mode === "code" ? (
              <Pressable onPress={send} disabled={busy || wait > 0} style={{ flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: T.border, backgroundColor: T.cream, alignItems: "center", justifyContent: "center", opacity: wait > 0 ? 0.5 : 1 }}>
                <Text style={{ fontFamily: F.xbold, fontSize: 12.5, color: T.softInk }}>{wait > 0 ? `ابعت تاني (${wait})` : "ابعت تاني"}</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => { setMode("idle"); setError(null); setNote(null); }} style={{ flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: T.border, backgroundColor: T.cream, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.softInk }}>إلغاء</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}

      {!!note && <Text style={{ fontFamily: F.body, fontSize: 11.5, lineHeight: 19, color: T.teal, textAlign: "right", marginTop: 8 }}>{note}</Text>}
      {!!error && <Text style={{ fontFamily: F.body, fontSize: 11.5, lineHeight: 19, color: T.red, textAlign: "right", marginTop: 8 }}>{error}</Text>}
    </View>
  );
}

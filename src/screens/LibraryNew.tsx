import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { F } from "../parity";
import { useTheme } from "../theme";
import { tok } from "../design/tokens";
import { AppHead } from "../design/AppHead";
import { Ic } from "../design/FeatherIcon";
import type { LibBook, LibraryData } from "./LibraryView";

const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (s: string | number) => String(s).replace(/[0-9]/g, (d) => AR[Number(d)]);

/** نسبة التقدم لو موجودة في نص الميتا، وإلا null */
function pctOf(meta: string): number | null {
  const m = /([٠-٩]+)\s*٪/.exec(meta || "");
  if (!m) return null;
  return Number(m[1].replace(/[٠-٩]/g, (d) => String(AR.indexOf(d))));
}

type SavedBook = { id: string; title: string; uri: string };

export default function LibraryNew({
  data,
  onRead,
  error,
  onRetry,
  saved,
  onOpenSaved,
}: {
  data: LibraryData;
  onRead?: (b: LibBook) => void;
  error?: string | null;
  onRetry?: () => void;
  saved?: SavedBook[];
  onOpenSaved?: (uri: string, title: string) => void;
}) {
  const { themeId } = useTheme();
  const T = tok(themeId !== "glowDay");
  const [flt, setFlt] = useState("الكل");
  const subjects = data.subjects || [];
  const chips = ["الكل", ...subjects.slice(0, 3)];
  const shown = data.books.filter(
    (b) => flt === "الكل" || b.subject === flt || (b.badge || "") === flt,
  );

  return (
    <View style={{ flex: 1, backgroundColor: T.head }}>
      <AppHead />
      <View style={{ flex: 1, backgroundColor: T.paper }}>
        <View style={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 12, flexDirection: "row-reverse", alignItems: "baseline", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 32, color: T.ink, letterSpacing: -0.6 }}>المكتبة</Text>
          <Text style={{ fontFamily: F.reg, fontSize: 11, color: T.muted }}>{ar(data.books.length)} كتاب</Text>
        </View>
        {error ? (
          <View style={{ marginHorizontal: 18, marginBottom: 12, borderRadius: 10, borderWidth: 1, borderColor: T.lineStrong, backgroundColor: T.paper3, padding: 12, flexDirection: "row-reverse", alignItems: "center", gap: 9 }}>
            <Ic name="wifi-off" size={15} color={T.brick} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.ink, textAlign: "right" }}>مفيش نت</Text>
              <Text style={{ fontFamily: F.reg, fontSize: 10.5, color: T.muted, textAlign: "right", marginTop: 2, lineHeight: 16 }}>
                المكتبة مش بتتحدّث دلوقتي. اللي نزّلته على جهازك موجود تحت ويفتح عادي.
              </Text>
            </View>
            {onRetry ? (
              <Pressable onPress={onRetry} style={{ paddingHorizontal: 12, height: 30, borderRadius: 15, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.coverInk }}>جرّب تاني</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {saved && saved.length ? (
          <View style={{ paddingHorizontal: 18, paddingBottom: 4 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.muted, textAlign: "right", marginBottom: 6 }}>اللي نزّلته على الجهاز</Text>
            {saved.map((b) => (
              <Pressable
                key={b.id}
                onPress={() => onOpenSaved?.(b.uri, b.title)}
                style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: T.line }}
              >
                <Ic name="download" size={13} color={T.brick} />
                <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.bold, fontSize: 11.5, color: T.ink, textAlign: "right" }}>{b.title}</Text>
                <Text style={{ fontFamily: F.reg, fontSize: 9.5, color: T.muted }}>يفتح من غير نت</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        <View style={{ flexDirection: "row-reverse", gap: 15, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: T.line }}>
          {chips.map((c) => {
            const on = c === flt;
            return (
              <Pressable key={c} onPress={() => setFlt(c)} style={{ paddingBottom: 8 }}>
                <Text style={{ fontFamily: F.bold, fontSize: 11, color: on ? T.ink : T.muted }}>{c}</Text>
                {on ? <View style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: 2, borderRadius: 1, backgroundColor: T.brick }} /> : null}
              </Pressable>
            );
          })}
        </View>
        {data.books.length === 0 && !data.loading ? (
          <View style={{ paddingHorizontal: 18, paddingTop: 26, alignItems: "center", gap: 6 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.ink, textAlign: "center" }}>{error ? "مفيش كتب متاحة من غير نت" : "المكتبة فاضية دلوقتي"}</Text>
            <Text style={{ fontFamily: F.reg, fontSize: 10.5, color: T.muted, textAlign: "center" }}>{error ? "الكتب اللي نزّلتها بتفضل موجودة فوق." : "جرّب تحدّث المكتبة بعد شوية."}</Text>
          </View>
        ) : null}
        {data.books.length === 0 && data.loading ? (
          <View style={{ paddingTop: 40, alignItems: "center", gap: 10 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.muted }}>بنجهّز المكتبة…</Text>
          </View>
        ) : null}
        <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 15, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", justifyContent: "space-between" }}>
            {shown.map((b) => {
              // الغلاف: المادة فوق، والوحدة في النص — الصف مكانه تحت العنوان
              const subject = b.subject || b.badge || "";
              const unit = b.section || b.term || (b.badge ? "مشروعات البكالوريا" : "");
              const pct = b.pct ?? pctOf(b.meta);
              const metaLine = [b.grade, pct === null ? "" : `${ar(pct)}٪`].filter(Boolean).join(" · ");
              return (
                <Pressable key={b.id} onPress={() => onRead?.(b)} style={{ width: "47.5%", marginBottom: 15 }}>
                  <View style={{ height: 99, borderRadius: 3, backgroundColor: T.cover, padding: 9, justifyContent: "space-between", overflow: "hidden", borderRightWidth: 3, borderRightColor: T.brick }}>
                    <Text style={{ fontFamily: F.bold, fontSize: 7.5, color: T.coverInk, opacity: 0.72 }} numberOfLines={1}>{subject}</Text>
                    <Text style={{ fontFamily: F.bold, fontSize: 11.5, lineHeight: 15, color: T.coverInk }} numberOfLines={2}>{unit || b.title}</Text>
                    <View style={{ height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,.2)", overflow: "hidden", marginTop: 9 }}>
                      {pct === null ? null : <View style={{ height: 3, width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: T.brick2 }} />}
                    </View>
                  </View>
                  <Text style={{ fontFamily: F.bold, fontSize: 11, lineHeight: 15, color: T.ink, marginTop: 8 }} numberOfLines={2} ellipsizeMode="tail">{b.title}</Text>
                  <Text style={{ fontFamily: F.reg, fontSize: 9, color: T.muted, marginTop: 1 }} numberOfLines={1}>
                    {metaLine}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

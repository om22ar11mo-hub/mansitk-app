import { T } from "../parity";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, BackHandler, FlatList, Image, Linking, Pressable, ScrollView, Text, View } from "react-native";

import { supabase } from "../lib/supabase";
import { reviewFileUrl } from "../lib/materials";
import VideoScreen from "./VideoScreen";
import ExamScreen from "./ExamScreen";
import Reader from "./Reader";
import { useTheme } from "../theme";
import { Card, Chip, FONT, SearchPill, Title, shadowCard } from "../ui";
import { Ic } from "../design/FeatherIcon";
import { alertDialog } from "../ui/dialog";

type Video = {
  id: string;
  title?: string | null;
  name?: string | null;
  subject?: string | null;
  grade?: string | null;
  url?: string | null;
  youtube_url?: string | null;
  thumbnail_url?: string | null;
  icon_url?: string | null;
  pdf_url?: string | null;
  pdf?: string | null;
};

/** المراجعات — نفس جدول الفيديوهات اللي المنصة بتقرا منه. */
export default function Reviews() {
  const { C } = useTheme();
  const [rows, setRows] = useState<Video[]>([]);
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState<string>("الكل");
  const [loading, setLoading] = useState(true);
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const [examFor, setExamFor] = useState<Video | null>(null);
  const [pdfFor, setPdfFor] = useState<Video | null>(null);
  const [fileBusy, setFileBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<Video | null>(null);

  useEffect(() => {
    let alive = true;
    // نفس استعلام الموقع: كل الفيديوهات، والفلترة بعد كده في التطبيق.
    // لو الاستعلام رجّع خطأ بنعرضه بدل صفر صامت، وبنحاول تاني من غير ترتيب.
    (async () => {
      const first = await supabase.from("videos").select("*").order("created_at", { ascending: false }).limit(200);
      let data = first.data as Video[] | null;
      let message = first.error?.message ?? null;
      if (!data || !data.length) {
        const plain = await supabase.from("videos").select("*").limit(200);
        if (plain.data?.length) {
          data = plain.data as Video[];
          message = null;
        } else if (plain.error?.message) {
          message = plain.error.message;
        }
      }
      if (!alive) return;
      setError(message);
      setRows(((data as Video[]) ?? []).filter((v) => v.url || v.youtube_url));
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setPlaying(null);
      return true;
    });
    return () => sub.remove();
  }, [playing]);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => r.subject && set.add(r.subject));
    return ["الكل", ...Array.from(set).slice(0, 8)];
  }, [rows]);

  const list = rows.filter((r) => {
    const t = `${r.title ?? r.name ?? ""} ${r.subject ?? ""}`;
    return (subject === "الكل" || r.subject === subject) && (!q.trim() || t.includes(q.trim()));
  });

  // FlatList مش ScrollView: ٢٠٠ كارت مرة واحدة كانت بتجمّد الأجهزة الضعيفة
  // (ANR) وبعدها أندرويد بيقفل التطبيق.
  const header = (
    <View style={{ paddingHorizontal: 16, paddingTop: 6, gap: 10 }}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
        <Title style={{ color: C.creamText }}>المراجعات 🎬</Title>
        <Text style={{ fontFamily: FONT.body, fontSize: 12.5, color: C.creamText, opacity: 0.7 }}>{rows.length} مراجعة</Text>
      </View>
      {!!error && (
        <Text style={{ fontFamily: FONT.body, fontSize: 12, color: C.brick, textAlign: "right" }}>
          مش قادر أجيب المراجعات: {error}
        </Text>
      )}

      <SearchPill value={q} onChange={setQ} placeholder="ابحث باسم المراجعة أو المادة..." />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: "row-reverse", gap: 8 }}>
        {subjects.map((s) => (
          <Chip key={s} label={s} on={s === subject} onPress={() => setSubject(s)} />
        ))}
      </ScrollView>
    </View>
  );

  if (loading) {
    return (
      <View>
        {header}
        <ActivityIndicator color={C.accent} style={{ marginTop: 24 }} />
      </View>
    );
  }

  if (playing) {
    const src = playing.url ?? playing.youtube_url ?? "";
    return (
      <VideoScreen
        url={src}
        title={playing.title ?? playing.name ?? "مراجعة"}
        poster={playing.thumbnail_url ?? playing.icon_url ?? null}
        onClose={() => setPlaying(null)}
      />
    );
  }

  if (examFor) {
    return (
      <ExamScreen
        reviewId={String(examFor.id)}
        title={examFor.title ?? examFor.name ?? "مراجعة"}
        subject={String(examFor.subject ?? "")}
        grade={String(examFor.grade ?? "")}
        onClose={() => setExamFor(null)}
      />
    );
  }
  if (pdfFor) {
    const src = pdfFor.pdf_url ?? pdfFor.pdf ?? "";
    return <Reader uri={src} title={pdfFor.title ?? pdfFor.name ?? "ملف المراجعة"} onClose={() => setPdfFor(null)} />;
  }

  return (
    <FlatList
      data={list}
      keyExtractor={(v, i) => String(v.id ?? i)}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={5}
      removeClippedSubviews
      ListEmptyComponent={
        <Text style={{ fontFamily: FONT.body, color: C.muted, textAlign: "center", marginTop: 24 }}>مفيش مراجعات هنا لسه.</Text>
      }
      renderItem={({ item: v }) => {
        const thumb = v.thumbnail_url || v.icon_url || "";
        return (
        <Pressable
          onPress={() => {
            const url = v.url ?? v.youtube_url;
            if (url) setPlaying(v);
          }}
          style={[{ backgroundColor: T.glass, borderRadius: 18, borderWidth: 1, borderColor: T.glassLine, padding: 12, marginHorizontal: 16, flexDirection: "row-reverse", alignItems: "center", gap: 12 }]}
        >
          <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: C.brickSoft, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {thumb && !broken[String(v.id)] ? (
              <Image
                source={{ uri: thumb }}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
                onError={() => setBroken((b) => ({ ...b, [String(v.id)]: true }))}
              />
            ) : (
              <Ic name="play" size={22} color={C.brick} />
            )}
          </View>
          <View style={{ flex: 1, flexShrink: 1, minWidth: 0, gap: 3 }}>
            <Text numberOfLines={2} style={{ fontFamily: FONT.bold, fontSize: 14, color: C.ink, textAlign: "right", lineHeight: 21 }}>
              {v.title ?? v.name ?? "مراجعة"}
            </Text>
            <Text style={{ fontFamily: FONT.body, fontSize: 12, color: C.muted, textAlign: "right" }}>
              {[v.subject, v.grade].filter(Boolean).join(" · ")}
            </Text>
            {/* ملف المراجعة + الامتحان: مكانهم جوه الكارت */}
            <View style={{ flexDirection: "row-reverse", gap: 7, marginTop: 7 }}>
              <Pressable
                onPress={() => setExamFor(v)}
                accessibilityLabel="امتحان المراجعة"
                style={({ pressed }) => ({ flexDirection: "row-reverse", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: C.brick, opacity: pressed ? 0.75 : 1 })}
              >
                <Ic name="edit-3" size={12} color="#FFF6E6" />
                <Text style={{ fontFamily: FONT.bold, fontSize: 10.5, color: "#FFF6E6" }}>امتحان</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  setFileBusy(String(v.id));
                  const url = await reviewFileUrl(String(v.id));
                  setFileBusy(null);
                  if (!url) {
                    alertDialog("مفيش ملف", "المراجعة دي ملهاش ملف على المنصة لحد دلوقتي.");
                    return;
                  }
                  // روابط المنصة على Google Drive — بتتفتح برّه التطبيق
                  void Linking.openURL(url).catch(() => alertDialog("مش قادر أفتح الملف", "جرّب تاني بعد شوية."));
                }}
                accessibilityLabel="ملف المراجعة"
                style={{ flexDirection: "row-reverse", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: C.line }}
              >
                <Ic name="file-text" size={12} color={C.ink} />
                <Text style={{ fontFamily: FONT.bold, fontSize: 10.5, color: C.ink }}>{fileBusy === String(v.id) ? "بيدوّر…" : "الملف"}</Text>
              </Pressable>
            </View>
          </View>
          {/* زرار يوتيوب واضح: بيفتح الفيديو على يوتيوب نفسه، والضغط على الكارت بيفتحه هنا */}
          {v.youtube_url ? (
            <Pressable
              onPress={() => Linking.openURL(v.youtube_url!).catch(() => {})}
              accessibilityRole="button"
              accessibilityLabel="افتح الفيديو على يوتيوب"
              hitSlop={8}
              style={({ pressed }) => ({ flexDirection: "row-reverse", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, backgroundColor: C.brickSoft, opacity: pressed ? 0.7 : 1 })}
            >
              <Ic name="youtube" size={14} color={C.brick} />
              <Text style={{ fontFamily: FONT.bold, fontSize: 11, color: C.brick }}>يوتيوب</Text>
            </Pressable>
          ) : null}
        </Pressable>
        );
      }}
    />
  );
}

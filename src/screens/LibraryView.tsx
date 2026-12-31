import React from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Card, Chip, NoticeBanner, NoticeData, SearchBox, SelectBox, Small, T, Title, F, shadowCard } from "../parity";

export type LibBook = {
  id: string;
  title: string;
  meta: string;
  badge?: string;
  warn?: string;
};

export type LibraryData = {
  notice?: NoticeData | null;
  total: string;
  subjects: string[];
  filters: string[];
  books: LibBook[];
};

type Props = {
  data: LibraryData;
  onSearch?: (q: string) => void;
  onRead?: (b: LibBook) => void;
  onDownload?: (b: LibBook) => void;
  onSave?: (b: LibBook) => void;
  onOpenResearches?: () => void;
  onOpenDownloads?: () => void;
  onPickFilter?: (i: number) => void;
  error?: string | null;
  onRetry?: () => void;
  busy?: string | null;
  progress?: Record<string, number>;
};

export default function LibraryView(props: Props) {
  const { data } = props;
  const [q, setQ] = React.useState("");
  const [subject, setSubject] = React.useState<string | null>(null);
  const [noticeOff, setNoticeOff] = React.useState(false);

  const books = data.books.filter((b) => (subject ? true : true)).filter((b) => (q.trim() ? b.title.includes(q.trim()) : true));

  // قايمة افتراضية (FlatList): ٦٩٣ كارت في ScrollView كانت بتجمّد الأجهزة الضعيفة
  // وتخلي أندرويد يقفل التطبيق.
  const header = (
    <>
      {!noticeOff && !!data.notice && (
        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <Card style={{ padding: 12 }}>
            <NoticeBanner {...data.notice} onClose={() => setNoticeOff(true)} />
          </Card>
        </View>
      )}

      <View style={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 8 }}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
          <View>
            <Title size={24}>المكتبة</Title>
            <Small>{data.total}</Small>
          </View>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
            <GhostSmall label="الأبحاث" onPress={props.onOpenResearches} />
            <GhostSmall label="اللي حمّلته" onPress={props.onOpenDownloads} />
          </View>
        </View>

        <View style={{ marginBottom: 12 }}>
          <SearchBox value={q} onChange={setQ} placeholder="ابحث باسم الكتاب أو الملف..." />
        </View>

        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, flexDirection: "row" }} style={{ flex: 1, direction: "rtl" }}>
            {data.subjects.map((s) => (
              <Chip key={s} label={s} on={subject === s} onPress={() => setSubject(subject === s ? null : s)} />
            ))}
          </ScrollView>
          <Chip label="الكل" on={subject === null} onPress={() => setSubject(null)} />
          <Pressable
            style={{ width: 34, height: 34, borderRadius: 999, borderWidth: 1, borderColor: T.brick, justifyContent: "center", alignItems: "center" }}
          >
            <Feather name="menu" size={16} color={T.brick} />
          </Pressable>
        </View>

        <View style={[{ backgroundColor: T.card, borderRadius: 16, padding: 10, marginBottom: 16, flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 }, shadowCard]}>
          {data.filters.map((f, i) => (
            <View key={f} style={{ width: "48%", flexGrow: 1 }}>
              <SelectBox value={f} onPress={() => props.onPickFilter?.(i)} />
            </View>
          ))}
        </View>

        {books.length === 0 && (
          <View style={[{ backgroundColor: T.card, borderRadius: 16, padding: 20, alignItems: "center", gap: 10 }, shadowCard]}>
            <Feather name="wifi-off" size={22} color={T.brick} />
            <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: T.ink, textAlign: "center" }}>
              {props.error ?? "مفيش نتائج مطابقة"}
            </Text>
            {!!props.onRetry && (
              <Pressable onPress={props.onRetry} style={{ backgroundColor: T.brick, borderRadius: 12, paddingHorizontal: 22, minHeight: 42, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.onBrick }}>جرّب تاني</Text>
              </Pressable>
            )}
          </View>
        )}

      </View>
    </>
  );

  return (
    <FlatList
      data={books}
      keyExtractor={(b, i) => String(b.id ?? i)}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingBottom: 120 }}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={5}
      removeClippedSubviews
      renderItem={({ item: b }) => (
        <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
          {(() => {
            return (
            <View key={b.id} style={[{ backgroundColor: "rgba(255,255,255,0.45)", borderRadius: 18, borderWidth: 1, borderColor: "rgba(255,255,255,0.45)", padding: 16 }, shadowCard]}>
              <View style={{ position: "absolute", top: -13, left: "50%", marginLeft: -40, width: 80, height: 14, borderTopLeftRadius: 7, borderTopRightRadius: 7, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: "#E8C98F" }} />
              <View style={{ flexDirection: "row-reverse", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <Text style={{ fontFamily: F.xbold, fontSize: 15, lineHeight: 22, color: T.ink, textAlign: "right", flexShrink: 1 }}>{b.title}</Text>
                {!!b.badge && (
                  <View style={{ borderRadius: 999, backgroundColor: "rgba(166,61,34,0.15)", paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.brick }}>{b.badge}</Text>
                  </View>
                )}
              </View>
              {!!b.warn && (
                <Text style={{ fontFamily: F.bold, fontSize: 11, lineHeight: 18, color: T.gold, textAlign: "right", marginTop: 4 }}>{b.warn}</Text>
              )}
              <Small style={{ marginTop: 4 }}>{b.meta}</Small>

              {props.busy === b.id && (
                <View style={{ marginTop: 10, gap: 6 }}>
                  <View style={{ height: 6, borderRadius: 999, backgroundColor: T.ghost, overflow: "hidden" }}>
                    <View style={{ width: `${Math.round((props.progress?.[b.id] ?? 0) * 100)}%`, height: 6, backgroundColor: T.brick }} />
                  </View>
                  <Small>
                    {(props.progress?.[b.id] ?? 0) > 0
                      ? `بينزّل… ${Math.round((props.progress?.[b.id] ?? 0) * 100)}٪`
                      : "بنجهّز الملف…"}
                  </Small>
                </View>
              )}

              <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 12, opacity: props.busy === b.id ? 0.55 : 1 }}>
                <Pressable
                  disabled={props.busy === b.id}
                  onPress={() => props.onRead?.(b)}
                  style={[{ flex: 1, backgroundColor: T.brick, borderRadius: 12, minHeight: 44, alignItems: "center", justifyContent: "center" }, shadowCard]}
                >
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.onBrick }}>قراءة</Text>
                </Pressable>
                <Pressable
                  disabled={props.busy === b.id}
                  onPress={() => props.onDownload?.(b)}
                  style={{ flex: 1, backgroundColor: T.ghost, borderRadius: 12, minHeight: 44, alignItems: "center", justifyContent: "center" }}
                >
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.softInk }}>تحميل</Text>
                </Pressable>
                <Pressable
                  disabled={props.busy === b.id}
                  onPress={() => props.onSave?.(b)}
                  style={{ flex: 1, backgroundColor: T.ghost, borderRadius: 12, minHeight: 44, alignItems: "center", justifyContent: "center" }}
                >
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.softInk }}>حفظ</Text>
                </Pressable>
              </View>
            </View>
          );
          })()}
        </View>
      )}
    />
  );
}

function GhostSmall({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ backgroundColor: T.ghost, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, minHeight: 34, justifyContent: "center", flexDirection: "row-reverse", alignItems: "center", gap: 6 }}
    >
      <Feather name={label === "الأبحاث" ? "file-text" : "folder"} size={13} color={T.softInk} />
      <Text style={{ fontFamily: F.xbold, fontSize: 12, color: T.softInk }}>{label}</Text>
    </Pressable>
  );
}

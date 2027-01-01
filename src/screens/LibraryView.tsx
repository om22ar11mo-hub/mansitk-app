import React from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { F, T, shadowCard } from "../parity";
import { EmptyState } from "../ui/EmptyState";
import { ScreenBackdrop } from "../chrome";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type LibBook = {
  id: string; title: string; meta: string; badge?: string; warn?: string;
  /** حقول الغلاف: المادة والوحدة والصف — عشان الغلاف يوري الوحدة مش الصف */
  subject?: string; section?: string; grade?: string; term?: string; pct?: number | null;
};
export type LibraryData = {
  notice?: any;
  total: string;
  subjects: string[];
  filters: string[];
  books: LibBook[];
  loading?: boolean;
};

type Props = {
  data: LibraryData;
  onRead?: (b: LibBook) => void;
  onDownload?: (b: LibBook) => void;
  onSave?: (b: LibBook) => void;
  onOpenNotes?: () => void;
  onOpenHadith?: () => void;
  error?: string | null;
  onRetry?: () => void;
  busy?: string | null;
  progress?: Record<string, number>;
  onPickFilter?: (i: number) => void;
  loading?: boolean;
};

export default function LibraryView(props: Props) {
  const { data } = props;
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1 }}>
      <ScreenBackdrop />
    <FlatList
      data={data.books}
      keyExtractor={(b) => b.id}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View>
          {/* مساحة الهيدر المطلق فوق المحتوى */}
          <View style={{ height: insets.top + 64 }} />
          {/* العنوان: نافذة + مكتبة الملفات */}
          <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 34, color: T.creamText }}>مكتبة الملفات</Text>
            <View style={{ width: 74, height: 52, borderRadius: 8, backgroundColor: T.tealDeep, alignItems: "center", justifyContent: "center" }}>
              <View style={{ width: 62, height: 42, borderRadius: 4, backgroundColor: "#BFD8E8", flexDirection: "row-reverse" }}>
                <View style={{ width: 3, backgroundColor: "#8A6A4A" }} />
                <View style={{ flex: 1 }} />
                <View style={{ width: 3, backgroundColor: "#8A6A4A" }} />
              </View>
            </View>
          </View>

          {/* بحث */}
          <View style={[{ marginTop: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingHorizontal: 14, height: 48, flexDirection: "row-reverse", alignItems: "center", gap: 10 }, shadowCard]}>
            <Feather name="search" size={18} color={T.inkSoft} />
            <Text style={{ fontFamily: F.body, fontSize: 13.5, color: T.placeholder, flex: 1, textAlign: "right" }}>ابحث باسم الكتاب أو المادة...</Text>
          </View>

          {/* فلاتر المواد: شريط بيتسحب، كل شريحة في سطر واحد */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ flexDirection: "row", gap: 8, paddingVertical: 2 }}
            style={{ marginTop: 14 }}
          >
            {(props.data.filters?.length ? props.data.filters : ["الكل"]).slice(0, 8).map((f, i) => (
              <Pressable
                key={f}
                onPress={() => props.onPickFilter?.(i)}
                style={{
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                  backgroundColor: i === 0 ? T.brick : "transparent",
                }}
              >
                <Text numberOfLines={1} style={{ fontFamily: F.bold, fontSize: 13, color: i === 0 ? T.onBrick : T.creamText }}>{f}</Text>
                {i !== 0 && <View style={{ position: "absolute", bottom: 0, left: 6, right: 6, height: 2, borderRadius: 2, backgroundColor: T.border }} />}
              </Pressable>
            ))}
          </ScrollView>

          {/* فلترة / اللي حملته */}
          <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
            <View style={{ flexDirection: "row-reverse", gap: 10 }}>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
                <Feather name="filter" size={15} color={T.creamText} />
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.creamText }}>فلترة</Text>
              </View>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
                <Feather name="download" size={15} color={T.creamText} />
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.creamText }}>اللي حملته</Text>
              </View>
            </View>
            <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.creamText, opacity: 0.7 }}>تانية · بكالوريا</Text>
          </View>

          {!!props.error && <EmptyState icon="wifi-off" title="محتاج نت عشان تحمّل المكتبة" sub={props.error} action="جرّب تاني" onAction={props.onRetry} />}
          {!props.error && !props.data.books.length && (
            <EmptyState icon="book" title="مفيش ملفات هنا" sub="جرّب تغيّر الفلتر أو اسحب لتحديث" action="تحديث" onAction={props.onRetry} />
          )}
          <View style={{ height: 12 }} />
        </View>
      }
      renderItem={({ item }) => (
        <View style={{ marginBottom: 12 }}>
          {/* اللسان الصغير فوق الكارت زي المرجع */}
          <View style={{ alignSelf: "center", width: 54, height: 12, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: "#D9BE8A" }} />
          <View style={[{ borderRadius: 16, backgroundColor: T.card, paddingVertical: 16, paddingHorizontal: 14 }, shadowCard]}>
            <Text numberOfLines={2} style={{ fontFamily: F.xbold, fontSize: 16, lineHeight: 26, color: T.ink, textAlign: "right" }}>{item.title}</Text>
            <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right", marginTop: 4 }}>{item.meta}</Text>
            {props.busy === item.id ? (
              // فيدباك فوري: الكارت نفسه بيقول إنه شغال، بدل ما الزرار يبان ميت
              <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 14, paddingVertical: 11, borderRadius: 12, backgroundColor: T.surface2 }}>
                <ActivityIndicator size="small" color={T.brick} />
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.ink }}>
                  {typeof props.progress?.[item.id] === "number" && (props.progress[item.id] ?? 0) > 0
                    ? `بنجهّز الملف… ${Math.round((props.progress[item.id] ?? 0) * 100)}٪`
                    : "لحظة… بنجيب الملف"}
                </Text>
              </View>
            ) : (
            <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 14 }}>
              <Pressable onPress={() => props.onRead?.(item)} style={{ flex: 1.2, borderRadius: 12, backgroundColor: T.brick, paddingVertical: 11, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Feather name="book-open" size={15} color={T.onBrick} />
                <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.onBrick }}>قراءة</Text>
              </Pressable>
              <Pressable onPress={() => props.onDownload?.(item)} style={{ flex: 1, borderRadius: 12, backgroundColor: T.surface2, paddingVertical: 11, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Feather name="download" size={15} color={T.creamText} />
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.ink }}>تحميل</Text>
              </Pressable>
              <Pressable onPress={() => props.onSave?.(item)} style={{ flex: 1, borderRadius: 12, backgroundColor: T.surface2, paddingVertical: 11, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Feather name="bookmark" size={15} color={T.ink} />
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.ink }}>حفظ</Text>
              </Pressable>
            </View>
            )}
          </View>
        </View>
      )}
      />
    </View>
  );
}

function Row({ icon, title, sub, onPress }: { icon: any; title: string; sub?: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[{ borderRadius: 22, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 14, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}>
      <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={20} color={T.brick} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.xbold, fontSize: 14.5, color: T.ink, textAlign: "right" }}>{title}</Text>
        {!!sub && <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, textAlign: "right" }}>{sub}</Text>}
      </View>
      <Feather name="chevron-left" size={16} color={T.inkSoft} />
    </Pressable>
  );
}

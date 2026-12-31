import React from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { F, T, shadowCard } from "../parity";
import { EmptyState } from "../ui/EmptyState";

export type LibBook = { id: string; title: string; meta: string; badge?: string; warn?: string };
export type LibraryData = {
  notice?: any;
  total: string;
  subjects: string[];
  filters: string[];
  books: LibBook[];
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
};

export default function LibraryView(props: Props) {
  const { data } = props;

  return (
    <FlatList
      data={data.books}
      keyExtractor={(b) => b.id}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 170 }}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View>
          <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 36, color: T.onBg, textAlign: "right", marginTop: 6 }}>المكتبة</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: T.onBg, opacity: 0.7, textAlign: "right", marginTop: 2 }}>{data.total}</Text>

          <View style={{ gap: 9, marginTop: 14 }}>
            <Row icon="edit-3" title="ملاحظاتي" sub="اللي كتبته" onPress={props.onOpenNotes} />
            <Row icon="book-open" title="أحاديث وآيات" sub="لكل يوم" onPress={props.onOpenHadith} />
          </View>

          <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.onBg, textAlign: "right", marginTop: 22, marginBottom: 10 }}>الكتب والملفات</Text>
          {!!props.error && <EmptyState icon="wifi-off" title="محتاج نت عشان تحمّل المكتبة" sub={props.error} action="جرّب تاني" onAction={props.onRetry} />}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => props.onRead?.(item)}
          style={[{ marginBottom: 9, borderRadius: 22, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 12, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}
        >
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
            <Feather name={item.badge === "أبحاث" ? "file-text" : "book"} size={19} color={T.brick} />
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={2} style={{ fontFamily: F.bold, fontSize: 14, lineHeight: 23, color: T.ink, textAlign: "right" }}>{item.title}</Text>
            <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, textAlign: "right", marginTop: 2 }}>{item.meta}</Text>
          </View>
          <Feather name="chevron-left" size={16} color={T.inkSoft} />
        </Pressable>
      )}
    />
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

import React from "react";
import { Pressable, Text, View } from "react-native";
import Pdf from "react-native-pdf";

import { T, F } from "../parity";
import { saveProgress } from "../lib/progress";
import { Ic } from "../design/FeatherIcon";

/** قارئ الكتب — بيفتح الملف المحفوظ على الجهاز، فبيشتغل من غير نت. */
export default function Reader({ uri, title, slug, onClose }: { uri: string; title: string; slug?: string; onClose: () => void }) {
  const [failed, setFailed] = React.useState(false);
  const [page, setPage] = React.useState(0);
  const [total, setTotal] = React.useState(0);
  return (
    <View style={{ flex: 1, backgroundColor: T.cream }}>
      <View style={{ backgroundColor: T.teal, paddingTop: 14, paddingBottom: 14, paddingHorizontal: 16, flexDirection: "row-reverse", alignItems: "center", gap: 14 }}>
        <Pressable onPress={onClose} hitSlop={12} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Ic name="arrow-right" size={18} color="#FFFFFF" />
        </Pressable>
        {/* العنوان بيتقص بـ… ومسافة ثابتة عن الزرار — العنوان الطويل مبيخشش تحته */}
        <View style={{ flex: 1, minWidth: 0, paddingHorizontal: 4 }}>
          <Text numberOfLines={1} ellipsizeMode="tail" style={{ fontFamily: F.bold, fontSize: 14, color: "#FFFFFF", textAlign: "right" }}>{title}</Text>
        </View>
        {total > 0 ? (
          <Text numberOfLines={1} style={{ flexShrink: 0, fontFamily: F.bold, fontSize: 11, color: "#FFFFFF", opacity: 0.85 }}>{`صفحة ${page} من ${total}`}</Text>
        ) : null}
      </View>
      {failed && (
        <Text style={{ fontFamily: F.bold, color: T.brick, textAlign: "center", padding: 16 }}>
          الملف مش راضي يفتح. ارجع وجرّب تنزّله تاني.
        </Text>
      )}
      <Pdf
        source={{ uri }}
        style={{ flex: 1, width: "100%", backgroundColor: T.cream }}
        onError={() => setFailed(true)}
        onLoadComplete={(n) => setTotal(n)}
        onPageChanged={(pg, n) => {
          setPage(pg);
          if (slug) void saveProgress(slug, pg, n);
        }}
        enablePaging={false}
        spacing={8}
      />
    </View>
  );
}

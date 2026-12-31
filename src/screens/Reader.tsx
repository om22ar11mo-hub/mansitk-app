import React from "react";
import { Pressable, Text, View } from "react-native";
import Pdf from "react-native-pdf";
import { Feather } from "@expo/vector-icons";
import { T, F } from "../parity";

/** قارئ الكتب — بيفتح الملف المحفوظ على الجهاز، فبيشتغل من غير نت. */
export default function Reader({ uri, title, onClose }: { uri: string; title: string; onClose: () => void }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: T.cream }}>
      <View style={{ backgroundColor: T.teal, paddingTop: 14, paddingBottom: 14, paddingHorizontal: 16, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
        <Pressable onPress={onClose} hitSlop={12} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" }}>
          <Feather name="arrow-right" size={18} color="#FFFFFF" />
        </Pressable>
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.bold, fontSize: 14, color: "#FFFFFF", textAlign: "right" }}>{title}</Text>
      </View>
      {failed && (
        <Text style={{ fontFamily: F.bold, color: T.brick, textAlign: "center", padding: 16 }}>
          الملف مش راضي يفتح. ارجع وجرّب تنزّله تاني.
        </Text>
      )}
      <Pdf source={{ uri }} style={{ flex: 1, width: "100%", backgroundColor: T.cream }} onError={() => setFailed(true)} enablePaging={false} spacing={8} />
    </View>
  );
}

import React from "react";
import { Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { F, T } from "../parity";

/** حالة موحّدة: مفيش نت / مفيش نتايج / حاجة مش موجودة — بشكل التطبيق مش بلوك رمادي. */
export function EmptyState({
  icon = "inbox",
  title,
  sub,
  action,
  onAction,
}: {
  icon?: any;
  title: string;
  sub?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={{ borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 22, alignItems: "center", gap: 10 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: T.surface, alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={22} color={T.brick} />
      </View>
      <Text style={{ fontFamily: F.xbold, fontSize: 15, lineHeight: 24, color: T.ink, textAlign: "center" }}>{title}</Text>
      {!!sub && <Text style={{ fontFamily: F.body, fontSize: 12.5, lineHeight: 22, color: T.inkSoft, textAlign: "center" }}>{sub}</Text>}
      {!!action && (
        <Pressable onPress={onAction} style={{ marginTop: 4, backgroundColor: T.brick, borderRadius: 14, paddingHorizontal: 22, paddingVertical: 11 }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.onBrick }}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

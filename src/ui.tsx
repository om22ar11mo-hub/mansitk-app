import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View, ViewStyle, TextStyle } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme, radius } from "./theme";

/** نفس الخطوط اللي المنصة بتستخدمها: Cairo للنص و Lalezar للعناوين. */
export const FONT = {
  body: "Cairo_400Regular",
  semi: "Cairo_600SemiBold",
  bold: "Cairo_700Bold",
  xbold: "Cairo_800ExtraBold",
  display: "Lalezar_400Regular",
};

export const shadowCard: ViewStyle = {
  shadowColor: "#2A2018", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.09, shadowRadius: 8, elevation: 3,
};
export const shadowNav: ViewStyle = {
  shadowColor: "#000", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.16, shadowRadius: 11, elevation: 10,
};
export const shadowBtn: ViewStyle = {
  shadowColor: "#A63D22", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 5, elevation: 3,
};

/** .g4-card — cream-2 + radius 16 + ظل خفيف */
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) {
  const { C } = useTheme();
  return <View style={[{ backgroundColor: C.surface, borderRadius: radius.card }, shadowCard, style]}>{children}</View>;
}

/** .g4-title — Lalezar 24 */
export function Title({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  const { C } = useTheme();
  return <Text style={[{ fontFamily: FONT.display, fontSize: 24, color: C.ink, textAlign: "right" }, style]}>{children}</Text>;
}

/** سطر عنوان قسم + لينك على الشمال */
export function SectionTitle({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  const { C } = useTheme();
  return (
    <View style={s.rowBetween}>
      <Title style={{ fontSize: 20 }}>{title}</Title>
      {!!action && (
        <Pressable onPress={onPress} hitSlop={8}>
          <Text style={{ fontFamily: FONT.xbold, fontSize: 13, color: C.brick }}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** .g4-chip / --on / --ghost */
export function Chip({ label, on, ghost, onPress, icon }: { label: string; on?: boolean; ghost?: boolean; onPress?: () => void; icon?: any }) {
  const { C } = useTheme();
  const bg = on ? C.brick : ghost ? "transparent" : C.surface;
  const color = on ? C.onAccent : ghost ? C.brick : C.ink;
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: bg,
        borderRadius: radius.chip,
        paddingVertical: 7,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: ghost ? C.brick : on ? C.brick : C.line,
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: 6,
      }}
    >
      {!!icon && <Feather name={icon} size={14} color={color} />}
      <Text style={{ fontFamily: on || ghost ? FONT.xbold : FONT.bold, fontSize: 13, color }}>{label}</Text>
    </Pressable>
  );
}

/** .g4-btn / --ghost */
export function Btn({ label, onPress, kind = "brick", icon, style, disabled }: { label: string; onPress?: () => void; kind?: "brick" | "ghost"; icon?: any; style?: ViewStyle; disabled?: boolean }) {
  const { C } = useTheme();
  const brick = kind === "brick";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          backgroundColor: brick ? C.brick : C.surface,
          borderRadius: radius.button,
          minHeight: 46,
          paddingVertical: 11,
          paddingHorizontal: 18,
          flexDirection: "row-reverse",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.5 : 1,
        },
        brick ? shadowBtn : null,
        style,
      ]}
    >
      {!!icon && <Feather name={icon} size={16} color={brick ? C.onAccent : C.ink} />}
      <Text style={{ fontFamily: FONT.xbold, fontSize: 15, color: brick ? C.onAccent : C.ink }}>{label}</Text>
    </Pressable>
  );
}

/** خانة البحث بشكل الكبسولة اللي في المنصة */
export function SearchPill({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const { C } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: 8,
        backgroundColor: C.surface,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: C.line,
        paddingHorizontal: 16,
        height: 48,
      }}
    >
      <Feather name="search" size={18} color={C.muted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        style={{ flex: 1, fontFamily: FONT.semi, fontSize: 14, color: C.ink, textAlign: "right", paddingVertical: 0 }}
      />
    </View>
  );
}

/** قايمة منسدلة بشكل المنصة (اختيار من قيم) */
export function Select({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  const { C } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        backgroundColor: C.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: C.line,
        paddingHorizontal: 12,
        paddingVertical: 11,
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Text numberOfLines={1} style={{ fontFamily: FONT.bold, fontSize: 13, color: C.ink, flexShrink: 1 }}>{value || label}</Text>
      <Feather name="chevron-down" size={16} color={C.muted} />
    </Pressable>
  );
}

/** دائرة أيقونة فاتحة بلون */
export function IconBubble({ icon, bg, color, size = 52, emoji }: { icon?: any; bg: string; color: string; size?: number; emoji?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: 14, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
      {emoji ? <Text style={{ fontSize: size * 0.48 }}>{emoji}</Text> : <Feather name={icon} size={size * 0.44} color={color} />}
    </View>
  );
}

export const s = StyleSheet.create({
  rowBetween: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  row: { flexDirection: "row-reverse", alignItems: "center" },
  col: { flexDirection: "column" },
});

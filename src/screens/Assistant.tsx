import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Platform, Pressable,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { ChatTurn, askAssistant } from "../lib/ai";
import { PaletteAlias, radius, useTheme } from "../theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const GREETING = "أنا أبو العريف، مساعدك في المنصة. اسألني في أي مادة، أو قوللي إيه اللي واقف معاك.";

export default function Assistant() {
  const { C } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(C), [C]);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<FlatList<ChatTurn>>(null);

  const send = async () => {
    const value = text.trim();
    if (!value || busy) return;
    const next: ChatTurn[] = [...turns, { role: "user", content: value }];
    setTurns(next);
    setText("");
    setBusy(true);
    setError(null);
    try {
      const reply = await askAssistant(next);
      setTurns([...next, { role: "assistant", content: reply || "مقدرتش أرد، جرّب تاني." }]);
    } catch (e: any) {
      setError(e?.message ?? "حصلت مشكلة في الاتصال");
    } finally {
      setBusy(false);
    }
  };

  const rows: ChatTurn[] = turns.length ? turns : [{ role: "assistant", content: GREETING }];

  return (
    <KeyboardAvoidingView style={s.wrap} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[s.header, { paddingTop: insets.top + 14 }]}>
        <View style={s.owlBadge}>
          <Image source={require("../../assets/logo/mansitk-owl-normal.png")} style={s.owl} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>أبو العريف</Text>
          <Text style={s.sub}>مساعدك في المنصة</Text>
        </View>
      </View>

      {error ? <Text style={s.error}>{error}</Text> : null}

      <FlatList
        ref={listRef}
        data={rows}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={s.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const mine = item.role === "user";
          return (
            <View style={[s.row, mine ? s.rowMine : s.rowOther]}>
              <View style={[s.bubble, mine ? s.bubbleMine : s.bubbleOther]}>
                <Text style={[s.msg, mine && s.msgMine]}>{item.content}</Text>
              </View>
            </View>
          );
        }}
      />

      {busy ? (
        <View style={s.thinking}>
          <ActivityIndicator color={C.accent} />
          <Text style={s.thinkingText}>أبو العريف بيفكر…</Text>
        </View>
      ) : null}

      <View style={s.composer}>
        <TextInput
          style={s.input}
          placeholder="اكتب سؤالك…"
          placeholderTextColor={C.muted}
          value={text}
          onChangeText={setText}
          textAlign="right"
          multiline
        />
        <Pressable style={[s.send, (!text.trim() || busy) && s.sendOff]} onPress={send} disabled={!text.trim() || busy}>
          <Text style={[s.sendText, (!text.trim() || busy) && s.sendTextOff]}>إرسال</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (C: PaletteAlias) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "transparent" },
  header: { flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  owlBadge: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  owl: { width: 40, height: 40, resizeMode: "contain" },
  title: { color: C.creamText, fontSize: 18, lineHeight: 26, fontWeight: "800", textAlign: "right", writingDirection: "rtl", flexShrink: 1 },
  sub: { color: C.creamText, opacity: 0.7, fontSize: 11, lineHeight: 17, textAlign: "right", writingDirection: "rtl", marginTop: 2 },
  error: { color: C.brick, textAlign: "center", fontSize: 12, paddingHorizontal: 16, marginBottom: 6 },
  list: { padding: 12, gap: 8, paddingBottom: 16 },
  row: { flexDirection: "row" },
  rowMine: { justifyContent: "flex-start" },
  rowOther: { justifyContent: "flex-end" },
  bubble: { maxWidth: "84%", borderRadius: radius.card, paddingHorizontal: 12, paddingVertical: 10 },
  bubbleMine: { backgroundColor: C.accent },
  bubbleOther: { backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  msg: { color: C.ink, fontSize: 14, textAlign: "right", writingDirection: "rtl", lineHeight: 21 },
  msgMine: { color: C.onAccent },
  thinking: { flexDirection: "row-reverse", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingBottom: 6 },
  thinkingText: { color: C.muted, fontSize: 12, writingDirection: "rtl" },
  composer: { flexDirection: "row-reverse", alignItems: "flex-end", gap: 8, padding: 10, borderTopWidth: 1.5, borderTopColor: C.line, backgroundColor: C.surface },
  input: { flex: 1, backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.line, borderRadius: radius.button, paddingHorizontal: 14, paddingVertical: 11, color: C.ink, maxHeight: 110, writingDirection: "rtl" },
  send: { backgroundColor: C.accent, borderRadius: radius.button, paddingHorizontal: 18, paddingVertical: 12, alignItems: "center", justifyContent: "center" },
  sendOff: { backgroundColor: C.accentSoft, borderWidth: 1.5, borderColor: C.line },
  sendText: { color: C.onAccent, fontWeight: "800" },
  sendTextOff: { color: C.muted },
});

import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { supabase } from "../lib/supabase";
import { PaletteAlias, radius, useTheme } from "../theme";
import { FONT } from "../ui";

type Msg = { id: string; user_id: string; name: string; text: string; created_at: string };

function hhmm(iso: string) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function Chat() {
  const { C } = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);
  const listRef = useRef<FlatList<Msg>>(null);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) return setLoading(false);

      // الاسم اللي بيظهر للطلبة التانيين — نفس اللي الموقع بيستخدمه
      const { data: profile } = await supabase.from("profiles").select("name").eq("id", user.id).maybeSingle();
      setMe({ id: user.id, name: (profile as any)?.name ?? "طالب" });

      const { data, error: loadError } = await supabase
        .from("chat_messages")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(200);
      if (loadError) setError(loadError.message);
      setMessages(((data as Msg[]) ?? []));
      setLoading(false);

      // نفس قناة الموقع: الرسائل بتوصل لحظياً
      channel = supabase
        .channel(`app-chat-${Math.random().toString(36).slice(2)}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (p) =>
          setMessages((m) => [...m, p.new as Msg]),
        )
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_messages" }, (p) =>
          setMessages((m) => m.filter((x) => x.id !== (p.old as Msg).id)),
        )
        .subscribe();
    })();

    return () => {
      if (channel) void supabase.removeChannel(channel);
    };
  }, []);

  const send = useCallback(async () => {
    const value = text.trim();
    if (!value || !me) return;
    setText("");
    const { error: sendError } = await supabase.from("chat_messages").insert({
      user_id: me.id,
      name: me.name,
      text: value,
    });
    if (sendError) setError(sendError.message);
  }, [text, me]);

  if (loading) {
    return <View style={s.center}><ActivityIndicator color={C.teal} size="large" /></View>;
  }

  return (
    <KeyboardAvoidingView
      style={s.wrap}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={s.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => {
          const mine = item.user_id === me?.id;
          return (
            <View style={[s.row, mine && s.rowMine]}>
              <View style={[s.bubble, mine ? s.bubbleMine : s.bubbleOther]}>
                {!mine ? <Text style={s.name}>{item.name}</Text> : null}
                <Text style={[s.text, mine && s.textMine]}>{item.text}</Text>
                <Text style={[s.time, mine && s.timeMine]}>{hhmm(item.created_at)}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={s.empty}>لسه مفيش رسايل. ابدأ الكلام.</Text>}
      />

      <View style={s.composer}>
        <TextInput
          style={s.input}
          placeholder="اكتب رسالة…"
          placeholderTextColor={C.muted}
          value={text}
          onChangeText={setText}
          textAlign="right"
          multiline
        />
        <Pressable style={[s.send, !text.trim() && s.sendOff]} onPress={send} disabled={!text.trim()}>
          <Text style={s.sendText}>إرسال</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (C: PaletteAlias) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, backgroundColor: C.bg, alignItems: "center", justifyContent: "center" },
  title: { color: C.ink, fontSize: 20, fontFamily: FONT.display, textAlign: "center", paddingTop: 16, writingDirection: "rtl" },
  error: { color: C.brick, textAlign: "center", fontSize: 12, marginTop: 6, paddingHorizontal: 16 },
  list: { padding: 12, gap: 8, paddingBottom: 104 },
  row: { flexDirection: "row-reverse" },
  rowMine: { flexDirection: "row" },
  bubble: { maxWidth: "80%", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9 },
  bubbleOther: { backgroundColor: "rgba(255,255,255,0.5)", borderWidth: 1, borderColor: "rgba(255,255,255,0.5)" },
  bubbleMine: { backgroundColor: C.accent, borderWidth: 1, borderColor: "rgba(255,255,255,0.22)" },
  name: { color: C.brick, fontSize: 11, fontFamily: FONT.xbold, marginBottom: 3, writingDirection: "rtl" },
  text: { color: C.ink, fontSize: 14, fontFamily: FONT.body, textAlign: "right", writingDirection: "rtl", lineHeight: 22 },
  textMine: { color: C.onAccent },
  time: { color: C.muted, fontSize: 10, fontFamily: FONT.body, marginTop: 4, textAlign: "left" },
  timeMine: { color: C.creamText, opacity: 0.75 },
  empty: { color: C.muted, textAlign: "center", marginTop: 40, fontFamily: FONT.body, writingDirection: "rtl" },
  composer: {
    flexDirection: "row-reverse", alignItems: "flex-end", gap: 8, padding: 10, marginBottom: 78,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.5)",
  },
  input: {
    flex: 1, backgroundColor: "rgba(255,255,255,0.6)", borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.7)",
    paddingHorizontal: 16, paddingVertical: 11, color: C.ink, maxHeight: 110, writingDirection: "rtl",
    fontFamily: FONT.body, fontSize: 14,
  },
  send: { backgroundColor: C.brick, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12 },
  sendOff: { opacity: 0.4 },
  sendText: { color: C.onAccent, fontFamily: FONT.xbold, fontSize: 14 },
});

import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { F, T, shadowCard } from "../parity";
import { Note, addNote, deleteNote, listNotes, restoreNote } from "../lib/notes";

/** ملاحظاتي — بتتكتب وتتحفظ على الجهاز، والحذف معاه «تراجع». */
export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [undo, setUndo] = useState<Note | null>(null);

  useEffect(() => {
    void listNotes().then(setNotes);
  }, []);

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 4000);
    return () => clearTimeout(t);
  }, [undo]);

  const save = async () => {
    const body = text.trim();
    if (!body) return;
    const n = await addNote(body);
    setNotes((prev) => [n, ...prev]);
    setText("");
  };

  const remove = async (n: Note) => {
    setNotes((prev) => prev.filter((x) => x.id !== n.id));
    await deleteNote(n.id);
    setUndo(n);
  };

  const takeBack = async () => {
    if (!undo) return;
    await restoreNote(undo);
    setNotes((prev) => [undo, ...prev].sort((a, b) => b.at - a.at));
    setUndo(null);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 6 }}>
        <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 36, color: T.onBg, textAlign: "right" }}>ملاحظاتي</Text>
        <Text style={{ fontFamily: F.body, fontSize: 12, color: T.onBg, opacity: 0.7, textAlign: "right", marginTop: 2 }}>
          {notes.length ? `${notes.length} ملاحظة على جهازك` : "لسه مفيش ملاحظات"}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={[{ borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 12 }, shadowCard]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="اكتب ملاحظة…"
            placeholderTextColor={T.placeholder}
            multiline
            style={{ minHeight: 66, fontFamily: F.body, fontSize: 14, lineHeight: 24, color: T.ink, textAlign: "right", textAlignVertical: "top" }}
          />
          <Pressable onPress={save} style={{ marginTop: 8, height: 44, borderRadius: 14, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.onBrick }}>احفظ الملاحظة</Text>
          </Pressable>
        </View>

        <View style={{ gap: 9, marginTop: 14 }}>
          {notes.map((n) => (
            <View key={n.id} style={[{ borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 14, flexDirection: "row-reverse", alignItems: "flex-start", gap: 10 }, shadowCard]}>
              <Feather name="edit-3" size={16} color={T.brick} style={{ marginTop: 3 }} />
              <Text style={{ flex: 1, fontFamily: F.body, fontSize: 13.5, lineHeight: 24, color: T.ink, textAlign: "right" }}>{n.text}</Text>
              <Pressable onPress={() => remove(n)} hitSlop={10} style={{ padding: 4 }}>
                <Feather name="trash-2" size={16} color={T.inkSoft} />
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      {!!undo && (
        <View style={{ position: "absolute", left: 16, right: 16, bottom: 96, borderRadius: 16, backgroundColor: T.tealDeep, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.creamText }}>اتشالت ملاحظة</Text>
          <Pressable onPress={takeBack} hitSlop={8}>
            <Text style={{ fontFamily: F.xbold, fontSize: 13, color: "#E08A5A" }}>تراجع</Text>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

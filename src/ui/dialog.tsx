import React, { useEffect, useRef, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { F, T, shadowCard } from "../parity";

export type DialogButton = { text: string; style?: "default" | "cancel" | "destructive"; onPress?: () => void };
type Req = { id: number; title: string; message?: string; buttons: DialogButton[] };

let push: ((r: Req) => void) | null = null;
let seq = 0;
const queue: Req[] = [];

/** بديل Alert.alert بشكل التطبيق (كحلي/ذهبي) بدل بوب أب النظام الأبيض. */
export function alertDialog(title: string, message?: string, buttons?: DialogButton[]) {
  const req: Req = {
    id: ++seq,
    title,
    message,
    buttons: buttons && buttons.length ? buttons : [{ text: "تمام", style: "default" }],
  };
  if (push) push(req);
  else queue.push(req);
}

function toneFor(title: string) {
  if (/فشل|مش قادر|مش متاح|محتاج|خطأ|مرفوض/.test(title)) return { icon: "alert-triangle" as const, color: T.red };
  if (/تم|اتحفظ|اتفعّل|اتفعل|نجح|تمام/.test(title)) return { icon: "check-circle" as const, color: T.brick };
  return { icon: "info" as const, color: T.brick };
}

export function DialogHost() {
  const [cur, setCur] = useState<Req | null>(null);
  const pending = useRef<Req[]>([]);

  useEffect(() => {
    push = (r) => {
      if (cur) pending.current.push(r);
      else setCur(r);
    };
    if (queue.length && !cur) setCur(queue.shift()!);
    return () => {
      push = null;
    };
  }, [cur]);

  const close = (after?: () => void) => {
    const next = pending.current.shift() ?? null;
    setCur(next);
    if (after) after();
  };

  if (!cur) return null;
  const tone = toneFor(cur.title);

  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => close()}>
      <View style={{ flex: 1, backgroundColor: "rgba(4,8,22,0.62)", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <View style={[{ width: "100%", maxWidth: 380, borderRadius: 24, backgroundColor: T.surface2, borderWidth: 1, borderColor: T.glassLine, padding: 20 }, shadowCard]}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }}>
              <Feather name={tone.icon} size={20} color={tone.color} />
            </View>
            <Text style={{ flex: 1, fontFamily: F.xbold, fontSize: 16, color: T.ink, textAlign: "right" }}>{cur.title}</Text>
          </View>

          {!!cur.message && (
            <Text style={{ marginTop: 12, fontFamily: F.body, fontSize: 13.5, lineHeight: 23, color: T.inkSoft, textAlign: "right" }}>{cur.message}</Text>
          )}

          <View style={{ flexDirection: "row-reverse", gap: 10, marginTop: 18 }}>
            {cur.buttons.map((b, i) => {
              const primary = b.style !== "cancel";
              return (
                <Pressable
                  key={`${b.text}-${i}`}
                  onPress={() => close(b.onPress)}
                  style={{
                    flex: 1,
                    minHeight: 46,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: primary ? T.brick : "transparent",
                    borderWidth: primary ? 0 : 1,
                    borderColor: T.glassLine,
                  }}
                >
                  <Text style={{ fontFamily: F.bold, fontSize: 14, color: primary ? T.onBrick : T.inkSoft }}>{b.text}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

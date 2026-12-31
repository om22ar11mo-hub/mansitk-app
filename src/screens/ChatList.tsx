import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { F, T, shadowCard } from "../parity";
import { ChatRoom, fetchChannels } from "../lib/chatRooms";

type Props = { onOpenAssistant: () => void; onOpenRoom: (room: ChatRoom) => void };

/** الدردشة — قايمة زي واتساب: أبو العريف، ودردشة الطلاب. */
export default function ChatList({ onOpenAssistant, onOpenRoom }: Props) {
  const [general, setGeneral] = React.useState<ChatRoom | null>(null);
  const [rooms, setRooms] = React.useState<ChatRoom[]>([]);
  React.useEffect(() => {
    void fetchChannels().then((c) => {
      setGeneral(c.general);
      setRooms(c.channels);
    });
  }, []);
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 36, color: T.onBg, textAlign: "right", marginTop: 6 }}>الدردشة</Text>

      <View style={{ gap: 10, marginTop: 16 }}>
        <Row icon="zap" title="أبو العريف" sub="اسألني في أي درس" onPress={onOpenAssistant} />
        <Row
          icon="message-square"
          title={general?.name ?? "دردشة الطلاب"}
          sub={general ? (general.count ? `${general.count} رسالة · الشات العام` : "الشات العام — ابدأ الكلام") : "الشات العام"}
          onPress={() => onOpenRoom(general ?? { key: null, name: "دردشة الطلاب", realtime: "chat:general", count: 0, lastAt: null })}
        />
      </View>

      {rooms.length > 0 && (
        <>
          <Text style={{ fontFamily: F.xbold, fontSize: 15, lineHeight: 24, color: T.onBg, textAlign: "right", marginTop: 22, marginBottom: 10 }}>
            غرف المواد
          </Text>
          <View style={{ gap: 10 }}>
            {rooms.map((r) => (
              <Row key={String(r.key)} icon="hash" title={r.name} sub={r.count ? `${r.count} رسالة` : "دردشة المادة"} onPress={() => onOpenRoom(r)} />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function Row({ icon, title, sub, onPress }: { icon: any; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[{ borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 12, flexDirection: "row-reverse", alignItems: "center", gap: 12 }, shadowCard]}>
      <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={20} color={T.onBrick} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.ink, textAlign: "right" }}>{title}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right", marginTop: 2 }}>{sub}</Text>
      </View>
    </Pressable>
  );
}

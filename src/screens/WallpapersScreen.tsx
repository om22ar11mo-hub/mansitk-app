import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { WALLPAPERS, savedWallpaper, setWallpaper } from "../lib/wallpapers";
import { T, Title, Small, F, shadowCard } from "../parity";

export default function WallpapersScreen({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = React.useState("teal");

  React.useEffect(() => {
    void savedWallpaper().then(setCurrent);
  }, []);

  const pick = async (id: string) => {
    setCurrent(id);
    await setWallpaper(id);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <Title size={24}>خلفيات</Title>
        <Pressable onPress={onClose} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }}>
          <Feather name="x" size={18} color={T.inkSoft} />
        </Pressable>
      </View>
      <Small style={{ marginBottom: 14 }}>الخلفية دي بتظهر في مؤقت التركيز.</Small>

      <View style={{ gap: 11 }}>
        {WALLPAPERS.map((w) => {
          const on = current === w.id;
          return (
            <Pressable key={w.id} onPress={() => pick(w.id)} style={[{ borderRadius: 16, overflow: "hidden", borderWidth: on ? 2 : 0, borderColor: T.brick }, shadowCard]}>
              <View style={{ height: 96, backgroundColor: w.from, justifyContent: "flex-end" }}>
                <View style={{ height: 56, backgroundColor: w.to }} />
                <View style={{ position: "absolute", left: 16, top: 16, flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 14, color: "#FFFFFF" }}>{w.name}</Text>
                  {on && <Feather name="check-circle" size={16} color="#FFFFFF" />}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

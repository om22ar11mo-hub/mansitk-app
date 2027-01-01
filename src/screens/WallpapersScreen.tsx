import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { WALLPAPERS, savedWallpaper, setWallpaper } from "../lib/wallpapers";
import { T, Title, Small, F, shadowCard } from "../parity";
import { Ic } from "../design/FeatherIcon";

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
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>      <Small style={{ marginBottom: 14 }}>الخلفية دي بتظهر في مؤقت التركيز.</Small>

      <View style={{ gap: 11 }}>
        {WALLPAPERS.map((w) => {
          const on = current === w.id;
          return (
            <Pressable key={w.id} onPress={() => pick(w.id)} style={[{ borderRadius: 16, overflow: "hidden", borderWidth: on ? 2 : 0, borderColor: T.brick }, shadowCard]}>
              <View style={{ height: 112, backgroundColor: w.from, flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 14, gap: 12 }}>
                {/* معاينة: نفس شكل مؤقت التركيز على ألوان الخلفية */}
                <View style={{ width: 58, height: 58, borderRadius: 29, borderWidth: 2, borderColor: "rgba(255,255,255,.35)", alignItems: "center", justifyContent: "center", backgroundColor: w.to }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 13, color: "#FFFFFF" }}>٢٥:٠٠</Text>
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ fontFamily: F.xbold, fontSize: 14, color: "#FFFFFF", textAlign: "right" }}>{w.name}</Text>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,.22)", width: "70%", alignSelf: "flex-end" }}>
                    <View style={{ height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,.75)", width: "45%" }} />
                  </View>
                </View>
                {on && <Ic name="check-circle" size={18} color="#FFFFFF" />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

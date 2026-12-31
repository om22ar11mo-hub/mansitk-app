import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { CITIES, PRAYER_NAMES, Timings, formatTime, getTimings, nextPrayer, readCache, setCity } from "../lib/prayer";
import { scheduleInSeconds } from "../lib/notify";
import { Card, T, Title, Small, F, shadowCard } from "../parity";

/** مواقيت الصلاة — بتحسب على الجهاز من مواقيت اليوم المحفوظة، فبتشتغل أوفلاين. */
export default function PrayerScreen({ onClose }: { onClose: () => void }) {
  const [cityId, setCityId] = useState("cairo");
  const [timings, setTimings] = useState<Timings | null>(null);
  const [remind, setRemind] = useState(false);
  const [note, setNote] = useState<string>("");

  useEffect(() => {
    (async () => {
      const cached = await readCache();
      if (cached) {
        setCityId(cached.cityId);
        setTimings(cached.timings);
      }
      const fresh = await getTimings(cached?.cityId ?? "cairo").catch(() => null);
      if (fresh) setTimings(fresh);
    })();
  }, []);

  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];
  const next = timings ? nextPrayer(timings) : null;

  const cycleCity = async () => {
    const i = CITIES.findIndex((c) => c.id === cityId);
    const nextCity = CITIES[(i + 1) % CITIES.length];
    setCityId(nextCity.id);
    await setCity(nextCity.id);
    const t = await getTimings(nextCity.id).catch(() => null);
    if (t) setTimings(t);
  };

  const toggleRemind = async () => {
    if (remind) {
      setRemind(false);
      setNote("");
      return;
    }
    if (!next) return;
    const id = await scheduleInSeconds(next.inMinutes * 60, `أذان ${next.label}`, `موعد صلاة ${next.label} في ${city.name}`);
    if (id) {
      setRemind(true);
      setNote(`هيوصلك تنبيه ${next.label} قبل الأذان.`);
    } else setNote("محتاج تسمح بالإشعارات من إعدادات الجهاز.");
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <Title size={24}>مواقيت الصلاة</Title>
        <Pressable onPress={onClose} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }}>
          <Feather name="x" size={18} color={T.inkSoft} />
        </Pressable>
      </View>

      <Card style={{ padding: 18, backgroundColor: T.teal, alignItems: "center", gap: 6 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 12, color: "rgba(247,241,230,0.75)" }}>
          {next ? `فاضل ${Math.floor(next.inMinutes / 60)} س ${next.inMinutes % 60} د` : "بنحدّث المواقيت…"}
        </Text>
        <Text style={{ fontFamily: F.display, fontSize: 34, color: "#FFFFFF" }}>{next ? next.label : "—"}</Text>
        <Text style={{ fontFamily: F.bold, fontSize: 15, color: T.creamText }}>{next ? formatTime(next.time) : ""}</Text>
      </Card>

      <View style={{ marginTop: 14, gap: 8 }}>
        {timings &&
          PRAYER_NAMES.map((p) => (
            <View
              key={p.key}
              style={[
                { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", backgroundColor: T.card, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 },
                shadowCard,
              ]}
            >
              <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink }}>{p.label}</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 13, color: T.inkSoft }}>{formatTime(timings[p.key])}</Text>
            </View>
          ))}
      </View>

      <Pressable
        onPress={cycleCity}
        style={[{ marginTop: 14, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", backgroundColor: T.card, borderRadius: 16, padding: 14 }, shadowCard]}
      >
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink }}>المدينة</Text>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: T.inkSoft }}>{city.name}</Text>
          <Feather name="chevron-down" size={16} color={T.inkSoft} />
        </View>
      </Pressable>

      <Pressable
        onPress={toggleRemind}
        style={[{ marginTop: 10, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", backgroundColor: T.card, borderRadius: 16, padding: 14 }, shadowCard]}
      >
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink }}>تنبيه بالصلوات</Text>
        <View style={{ width: 44, height: 26, borderRadius: 999, backgroundColor: remind ? T.brick : T.surface2, justifyContent: "center", alignItems: remind ? "flex-start" : "flex-end", paddingHorizontal: 3 }}>
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF" }} />
        </View>
      </Pressable>

      {!!note && <Small style={{ marginTop: 8 }}>{note}</Small>}
    </ScrollView>
  );
}

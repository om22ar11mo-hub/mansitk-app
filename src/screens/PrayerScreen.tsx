import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { CITIES, PRAYER_NAMES, Timings, formatTime, getTimings, nextPrayer, readCache, setCity } from "../lib/prayer";
import { scheduleInSeconds } from "../lib/notify";
import { alarmAvailable, cancelAlarm, scheduleAlarmAt, scheduleAlarmDaily } from "../lib/alarm";
import { Card, T, Title, Small, F, shadowCard } from "../parity";

const STORE_KEY = "mansitk_prayer_alarms";
const PRAYERS: { key: keyof Timings; label: string }[] = [
  { key: "fajr", label: "الفجر" },
  { key: "dhuhr", label: "الظهر" },
  { key: "asr", label: "العصر" },
  { key: "maghrib", label: "المغرب" },
  { key: "isha", label: "العشاء" },
];

async function readToggles(): Promise<Record<string, boolean>> {
  try {
    const raw = await SecureStore.getItemAsync(STORE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function writeToggles(v: Record<string, boolean>) {
  try {
    await SecureStore.setItemAsync(STORE_KEY, JSON.stringify(v));
  } catch {}
}

/** مواقيت الصلاة + منبه لكل صلاة على معادها الحقيقي (شاشة الرنين بنفس قفل المسائل). */
export default function PrayerScreen({ onClose }: { onClose: () => void }) {
  const [cityId, setCityId] = useState("cairo");
  const [timings, setTimings] = useState<Timings | null>(null);
  const [remind, setRemind] = useState(false);
  const [armed, setArmed] = useState<Record<string, boolean>>({});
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
      setArmed(await readToggles());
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
    // المواقيت اتغيّرت — بنعيد ضبط المنبهات الشغالة على المدينة الجديدة
    const on = Object.keys(armed).filter((k) => armed[k]);
    if (t && on.length) {
      for (const key of on) {
        const [h, m] = t[key as keyof Timings].split(":").map(Number);
        await scheduleAlarmDaily(key, h, m, `منبه صلاة ${PRAYERS.find((p) => p.key === key)?.label ?? ""}`);
      }
    }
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

  const togglePrayerAlarm = async (key: keyof Timings, label: string) => {
    const isOn = !!armed[key];
    if (isOn) {
      await cancelAlarm(key);
      const nextState = { ...armed, [key]: false };
      setArmed(nextState);
      await writeToggles(nextState);
      setNote(`منبه ${label} اتقفل.`);
      return;
    }
    if (!timings) return;
    if (!alarmAvailable()) {
      setNote("منبه الصلاة بالشاشة الكاملة بيشتغل على أندرويد بس.");
      return;
    }
    const [h, m] = timings[key].split(":").map(Number);
    const ok = await scheduleAlarmDaily(key, h, m, `منبه صلاة ${label}`);
    if (ok) {
      const nextState = { ...armed, [key]: true };
      setArmed(nextState);
      await writeToggles(nextState);
      setNote(`منبه ${label} هيضرب كل يوم ${formatTime(timings[key])} — بنفس شاشة المسائل.`);
    } else setNote("معرفتش أظبط المنبه — جرّب تاني.");
  };

  const testNow = async () => {
    if (!alarmAvailable()) {
      setNote("شاشة المنبه الكاملة بيشتغل على أندرويد بس.");
      return;
    }
    const at = new Date(Date.now() + 12000);
    const ok = await scheduleAlarmAt("test", at, "تجربة منبه المسألة");
    setNote(ok ? "المنبه هيرن بعد ١٠ ثواني — حل ٣ مسائل عشان يقف." : "معرفتش أظبط التجربة.");
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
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

      <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.onBg, textAlign: "right", marginTop: 20, marginBottom: 8 }}>منبه الصلاة</Text>
      <Small style={{ marginBottom: 10, textAlign: "right", color: T.creamText, opacity: 0.9 }}>
        كل صلاة ليها منبه لوحدها. بيضرب في معادها بالظبط، بشاشة كاملة فوق القفل، ومبيقفلش غير لما تحل ٣ مسائل.
      </Small>

      <View style={{ gap: 8 }}>
        {PRAYERS.map((p) => {
          const on = !!armed[p.key];
          return (
            <Pressable
              key={p.key}
              onPress={() => togglePrayerAlarm(p.key, p.label)}
              style={[
                { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", backgroundColor: T.card, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 },
                shadowCard,
              ]}
            >
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
                <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: T.surface2, alignItems: "center", justifyContent: "center" }}>
                  <Feather name="bell" size={16} color={on ? T.brick : T.inkSoft} />
                </View>
                <View>
                  <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink, textAlign: "right" }}>{p.label}</Text>
                  <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, textAlign: "right" }}>
                    {timings ? formatTime(timings[p.key]) : "—"}
                  </Text>
                </View>
              </View>
              <View style={{ width: 44, height: 26, borderRadius: 999, backgroundColor: on ? T.brick : T.surface2, justifyContent: "center", alignItems: on ? "flex-start" : "flex-end", paddingHorizontal: 3 }}>
                <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF" }} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={testNow}
        style={[{ marginTop: 12, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: T.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: T.border }, shadowCard]}
      >
        <Feather name="play-circle" size={17} color={T.brick} />
        <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: T.ink }}>جرّب شاشة المنبه دلوقتي (١٠ ثواني)</Text>
      </Pressable>

      <Small style={{ marginTop: 8, textAlign: "right", color: T.creamText, opacity: 0.9 }}>
        عشان تجرّب منبه الفجر بمعاده الحقيقي: شغّل مفتاح «الفجر» فوق — هيضرب في أول فجر جاي من غير ما تغيّر ساعة الجهاز.
      </Small>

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

      {!!note && <Small style={{ marginTop: 8, textAlign: "right", color: T.creamText }}>{note}</Small>}
    </ScrollView>
  );
}

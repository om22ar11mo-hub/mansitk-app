import { Halo } from "../components/Glow";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, Vibration, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { addSession, lastSevenDays, loadStats, minutesToday, streak, Stats } from "../lib/stats";
import { cancel, scheduleInSeconds } from "../lib/notify";
import { WALLPAPERS, savedWallpaper } from "../lib/wallpapers";
import { T, F } from "../parity";
import { setFullscreen } from "../ui/fullscreen";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SESSIONS = [
  { label: "بومودورو ٢٥", minutes: 25 },
  { label: "تركيز ٤٥", minutes: 45 },
  { label: "مراجعة ٩٠", minutes: 90 },
  { label: "ساعة ونص", minutes: 90 },
  { label: "تحدي ٤ ساعات", minutes: 240 },
];

const R = 96;
const CIRC = 2 * Math.PI * R;

function mmss(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** مؤقت التركيز — خلفية مختارة من «خلفيات»، وعدّاد كبير، والإشعار بيوصل حتى لو الشاشة قفلت. */
export default function Timer({
 onClose }: { onClose?: () => void }) {
  useEffect(() => {
    setFullscreen(true);
    return () => setFullscreen(false);
  }, []);

  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<Stats | null>(null);
  const [index, setIndex] = useState(1);
  const [remaining, setRemaining] = useState(SESSIONS[1].minutes * 60);
  const [running, setRunning] = useState(false);
  const [wall, setWall] = useState(WALLPAPERS[0]);
  const endsAt = useRef<number | null>(null);
  const startedAt = useRef<number | null>(null);
  const notifId = useRef<string | null>(null);

  const total = SESSIONS[index].minutes * 60;

  useEffect(() => {
    void loadStats().then(setStats);
    void savedWallpaper().then((id) => {
      const w = WALLPAPERS.find((x) => x.id === id);
      if (w) setWall(w);
    });
  }, []);

  const flush = async () => {
    void cancel(notifId.current);
    notifId.current = null;
    const started = startedAt.current;
    startedAt.current = null;
    if (!started) return;
    const minutes = (Date.now() - started) / 60000;
    if (minutes < 0.5) return;
    setStats(await addSession(minutes));
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round(((endsAt.current ?? 0) - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        endsAt.current = null;
        void flush();
        Vibration.vibrate([0, 400, 200, 400]);
      }
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    endsAt.current = Date.now() + remaining * 1000;
    startedAt.current = Date.now();
    setRunning(true);
    void scheduleInSeconds(remaining, "خلصت الجلسة 🎉", `${SESSIONS[index].label} خلصت. خد بريك قصير وارجع تاني.`).then((id) => {
      notifId.current = id;
    });
  };

  const pause = () => {
    setRunning(false);
    endsAt.current = null;
    void flush();
  };

  const reset = (nextIndex = index) => {
    setRunning(false);
    endsAt.current = null;
    void flush();
    setIndex(nextIndex);
    setRemaining(SESSIONS[nextIndex].minutes * 60);
  };

  const progress = 1 - remaining / total;
  const onDark = wall.id !== "sand";

  return (
    <View style={{ flex: 1, backgroundColor: wall.from }}>
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "55%", backgroundColor: wall.to }} />

      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 18, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16 }}>
          <Text style={{ fontFamily: F.display, fontSize: 24, color: onDark ? "#FFFFFF" : T.ink }}>جلسة تركيز</Text>
          {!!onClose && (
            <Pressable onPress={onClose} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: onDark ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.6)", alignItems: "center", justifyContent: "center" }}>
              <Feather name="x" size={18} color={onDark ? "#FFFFFF" : T.ink} />
            </Pressable>
          )}
        </View>

        {stats ? (
          <Text style={{ fontFamily: F.body, fontSize: 12, color: onDark ? "rgba(255,255,255,0.8)" : T.inkSoft, textAlign: "center", marginTop: 6 }}>
            النهارده {Math.round(minutesToday(stats))} دقيقة{streak(stats) > 0 ? ` · ${streak(stats)} يوم ورا بعض` : ""}
          </Text>
        ) : null}

        <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", justifyContent: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 14 }}>
          {SESSIONS.map((session, i) => {
            const on = i === index;
            return (
              <Pressable
                key={session.label}
                onPress={() => !running && reset(i)}
                style={{
                  borderRadius: 999,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  backgroundColor: on ? T.brick : onDark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.65)",
                  opacity: running && !on ? 0.45 : 1,
                }}
              >
                <Text style={{ fontFamily: on ? F.xbold : F.bold, fontSize: 13, color: on ? T.onBrick : onDark ? "#FFFFFF" : T.ink }}>{session.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ alignItems: "center", justifyContent: "center", marginTop: 6 }}>
          <Svg width={240} height={240}>
            <Circle cx={120} cy={120} r={R} stroke={onDark ? "rgba(255,255,255,0.22)" : "rgba(42,32,24,0.15)"} strokeWidth={14} fill="none" />
            <Circle
              cx={120}
              cy={120}
              r={R}
              stroke={wall.accent}
              strokeWidth={14}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
              transform="rotate(-90 120 120)"
            />
          </Svg>
          <View style={{ position: "absolute", alignItems: "center" }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 52, lineHeight: 64, color: onDark ? "#FFFFFF" : T.ink, fontVariant: ["tabular-nums"] }}>{mmss(remaining)}</Text>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: onDark ? "rgba(255,255,255,0.8)" : T.inkSoft, marginTop: 4 }}>
              {running ? "مركّز…" : "جاهز لما تقول"}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row-reverse", gap: 10, paddingHorizontal: 24, marginTop: 26 }}>
          {running ? (
            <Pressable onPress={pause} style={{ flex: 1, backgroundColor: T.card, borderRadius: 14, paddingVertical: 15, alignItems: "center" }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.softInk }}>وقّف مؤقتًا</Text>
            </Pressable>
          ) : (
            <Halo style={{ flex: 1 }} radius={12}>
            <Pressable onPress={start} disabled={remaining === 0} style={{ backgroundColor: T.brick, borderRadius: 14, paddingVertical: 15, alignItems: "center" }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 16, color: T.onBrick }}>{remaining === total ? "ابدأ" : "كمّل"}</Text>
            </Pressable>
            </Halo>
          )}
          <Pressable onPress={() => reset()} style={{ flex: 1, backgroundColor: onDark ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.7)", borderRadius: 14, paddingVertical: 15, alignItems: "center" }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 15, color: onDark ? "#FFFFFF" : T.ink }}>من الأول</Text>
          </Pressable>
        </View>

        {stats ? (
          <View style={{ flexDirection: "row-reverse", gap: 8, paddingHorizontal: 30, marginTop: 24, alignItems: "flex-end", justifyContent: "center" }}>
            {lastSevenDays(stats).map((day, i) => {
              const goal = Math.max(stats.goalMinutes, 30);
              const ratio = Math.min(1, day.minutes / goal);
              return (
                <View key={i} style={{ alignItems: "center", flex: 1 }}>
                  <View style={{ width: 16, height: 54, borderRadius: 8, backgroundColor: onDark ? "rgba(255,255,255,0.2)" : "rgba(42,32,24,0.15)", justifyContent: "flex-end", overflow: "hidden" }}>
                    <View style={{ width: "100%", height: `${Math.max(ratio * 100, day.minutes > 0 ? 8 : 0)}%`, backgroundColor: wall.accent, borderRadius: 8 }} />
                  </View>
                  <Text style={{ fontFamily: F.body, fontSize: 10, color: onDark ? "rgba(255,255,255,0.8)" : T.inkSoft, marginTop: 5 }}>{day.label}</Text>
                </View>
              );
            })}
          </View>
        ) : null}

        <View style={{ flex: 1 }} />
        <Text style={{ fontFamily: F.body, fontSize: 11.5, lineHeight: 20, color: onDark ? "rgba(255,255,255,0.7)" : T.inkSoft, textAlign: "center", paddingHorizontal: 28, paddingBottom: 8 }}>
          الجلسة بتتحفظ لوحدها · الإشعار بيوصلك حتى لو الشاشة قفلت
        </Text>
      </ScrollView>
    </View>
  );
}

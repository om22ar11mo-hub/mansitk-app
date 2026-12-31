import { alertDialog } from "./src/ui/dialog";
import { DialogHost } from "./src/ui/dialog";
import { useFullscreen } from "./src/ui/fullscreen";
import { GlowBackground } from "./src/components/Glow";
import React, { useEffect, useMemo, useState } from "react";
import { BackHandler, ActivityIndicator, Alert, Dimensions, I18nManager, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import type { Session } from "@supabase/supabase-js";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold, Cairo_800ExtraBold } from "@expo-google-fonts/cairo";
import { Lalezar_400Regular } from "@expo-google-fonts/lalezar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "./src/lib/supabase";
import { PALETTES, ThemeProvider, useTheme } from "./src/theme";
import { Card, FONT, Title } from "./src/ui";
import { fetchAnnouncements, Announcement } from "./src/lib/announcements";
import { sendHello } from "./src/lib/hello";
import { registerPush, watchPushToken } from "./src/lib/push";
import { cacheRead, cacheWrite } from "./src/lib/offline";
import { flushOutbox } from "./src/lib/sync";
import Login from "./src/screens/Login";
import Home from "./src/screens/Home";
import Library from "./src/screens/Library";
import Reviews from "./src/screens/Reviews";
import Timer from "./src/screens/Timer";
import Chat from "./src/screens/Chat";
import ChatList from "./src/screens/ChatList";
import Assistant from "./src/screens/Assistant";
import Support from "./src/screens/Support";
import Settings from "./src/screens/Settings";
import StudyScreen from "./src/screens/StudyScreen";
import NotesScreen from "./src/screens/NotesScreen";
import HadithScreen from "./src/screens/HadithScreen";
import Reader from "./src/screens/Reader";
import G4Nav, { TabKey } from "./src/components/G4Nav";
import { NAV_PILL_HEIGHT } from "./src/chrome";
import { SideDrawer, AppHeader } from "./src/chrome";
import ToolsScreen from "./src/screens/ToolsScreen";
import PrayerScreen from "./src/screens/PrayerScreen";
import StatsScreen from "./src/screens/StatsScreen";
import AdhkarScreen from "./src/screens/AdhkarScreen";
import WallpapersScreen from "./src/screens/WallpapersScreen";
import AlarmScreen from "./src/screens/AlarmScreen";

// الاتجاه LTR عندنا إحنا، وكل صفوف RTL بتتعمل بـrow-reverse — كده الشكل ثابت على كل الأجهزة.
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);

// الشاشة الافتتاحية بتتقفل من كودنا إحنا، ومش بنسيبها معلّقة لو أي حاجة اتأخرت.
void SplashScreen.preventAutoHideAsync().catch(() => {});

/** لو حصل خطأ في الرسم، بنعرض شاشة «حاول تاني» بدل شاشة بيضا أو تعليق. */
class Boundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={{ flex: 1, backgroundColor: "#F6ECDC", alignItems: "center", justifyContent: "center", padding: 28, gap: 14 }}>
        <Text style={{ fontFamily: "Cairo_700Bold", fontSize: 18, color: "#2A2018", textAlign: "center" }}>حصلت مشكلة والتطبيق مفتحش</Text>
        <Text style={{ fontFamily: "Cairo_400Regular", fontSize: 13, color: "#6B5A4B", textAlign: "center" }}>
          {String(this.state.error?.message ?? "").slice(0, 180)}
        </Text>
        <Pressable
          onPress={() => this.setState({ error: null })}
          style={{ backgroundColor: "#A63D22", borderRadius: 12, paddingHorizontal: 22, paddingVertical: 12 }}
        >
          <Text style={{ fontFamily: "Cairo_800ExtraBold", color: "#FFF6EA" }}>حاول تاني</Text>
        </Pressable>
      </View>
    );
  }
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
    Cairo_800ExtraBold,
    Lalezar_400Regular,
  });
  // الخطوط مالهاش تعلّق التطبيق: لو اتأخرت أكتر من ٢.٥ ثانية بنكمل بالخط الافتراضي
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 2500);
    return () => clearTimeout(t);
  }, []);

  const ready = fontsLoaded || !!fontError || waited;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: "#F6ECDC" }} />;

  return (
    <Boundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <Shell />
        </ThemeProvider>
      </SafeAreaProvider>
    </Boundary>
  );
}

type Overlay = "notes" | "hadith" | "students" | "account" | "assistant" | "timer" | "support" | "announcements" | "tools" | "prayer" | "stats" | "adhkar" | "wallpapers" | "alarm" | null;

function Shell() {
  const { C, themeId, setTheme } = useTheme();
  const insets = useSafeAreaInsets();
  // مساحة الشريط العايم: المحتوى مبيوصلش تحته خالص
  const navSpace = NAV_PILL_HEIGHT + Math.max(12, insets.bottom + 8) + 8;
  const fullScreen = useFullscreen();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<TabKey>("home");
  const [visit, setVisit] = useState(0);
  const [reading, setReading] = useState<{ uri: string; title: string } | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [unread, setUnread] = useState(0);
  const [drawerArmed, setDrawerArmed] = useState(false);
  const [room, setRoom] = useState<{ key: string | null; name: string } | null>(null);
  const winW = Dimensions.get("window").width;

  useEffect(() => {
    // ١) آخر جلسة معروفة من الجهاز: بنرسم بيها فورًا بدل ما نستنى الـsecure store
    void (async () => {
      const cached = await cacheRead<{ user: any }>("session_user");
      if (cached?.user) {
        setSession({ user: cached.user } as Session);
        setReady(true);
      }
    })();

    // ٢) وبعدين نتأكد من الجلسة الحقيقية
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
      if (data.session?.user) void cacheWrite("session_user", { user: data.session.user });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      void cacheWrite("session_user", { user: s?.user ?? null });
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // مرة واحدة عند الفتح: التنقل بين الشاشات مش المفروض يعمل طلب شبكة جديد
  useEffect(() => {
    fetchAnnouncements(9).then((rows) => setUnread(rows.length));
  }, []);

  // مزامنة طابور الأوفلاين وتسجيل توكن الإشعارات (بيتجاهلوا الفشل بهدوء)
  useEffect(() => {
    if (!ready || !session) return;
    void flushOutbox();
    void registerPush();
    watchPushToken();
  }, [ready, session]);

  // عدّاد التركيب: مرة لكل جهاز، من غير ما يحبس فتح التطبيق
  useEffect(() => {
    if (!ready) return;
    const email = session?.user?.email ?? "";
    const phone = /^s(\d{10,})@ibda2\.app$/.test(email) ? email.slice(1, email.indexOf("@")) : null;
    void sendHello(phone);
  }, [ready, session]);

  const go = (next: TabKey) => {
    setOverlay(null);
    setTab(next);
    setVisit((v) => v + 1);
  };

  const cycleTheme = () => {
    const i = PALETTES.findIndex((p) => p.id === themeId);
    setTheme(PALETTES[(i + 1) % PALETTES.length].id);
  };

  // زرار الرجوع: يقفل اللي مفتوح الأول، وميخرجش من التطبيق غير من الرئيسية
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (reading) { setReading(null); return true; }
      if (drawerArmed) { setDrawerArmed(false); return true; }
      if (overlay) { setOverlay(null); return true; }
      if (tab !== "home") { setTab("home"); return true; }
      return false;
    });
    return () => sub.remove();
  }, [reading, drawerArmed, overlay, tab]);

  // مفيش شاشة انتظار: الهوم بيرسم فورًا من الكاش، والجلسة بتتأكد في الخلفية


  if (!session) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <GlowBackground />
        <Login />
      </View>
    );
  }

  const openBook = (uri: string, title: string) => setReading({ uri, title });

  // التاب المظلل لازم يطابق اللي على الشاشة: «حسابي» مش تاب من الخمسة،
  // ومحادثة أبو العريف/دردشة الطلاب تبع تاب «الدردشة».
  const navActive: TabKey | null =
    overlay === "account" ? null : overlay === "assistant" || overlay === "students" ? "chat" : tab;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {!reading && <GlowBackground />}

      {reading ? (
        <Reader uri={reading.uri} title={reading.title} onClose={() => { setReading(null); setVisit((v) => v + 1); }} />
      ) : (
        <>
          {!fullScreen && <AppHeader unread={unread} onAccount={() => setOverlay("account")} />}

          <View style={{ flex: 1, paddingBottom: fullScreen ? 0 : navSpace }}>
            {overlay === "tools" ? (
              <ToolsScreen
                onClose={() => setOverlay(null)}
                onOpen={(k) => {
                  if (k === "focus") setOverlay("timer");
                  else if (k === "prayer") setOverlay("prayer");
                  else if (k === "stats") setOverlay("stats");
                  else if (k === "adhkar") setOverlay("adhkar");
                  else if (k === "wallpapers") setOverlay("wallpapers");
                  else if (k === "alarm") setOverlay("alarm");
                  else alertDialog("قريب", "الأداة دي هتتفتح في التحديث الجاي.");
                }}
              />
            ) : overlay === "prayer" ? (
              <PrayerScreen onClose={() => setOverlay(null)} />
            ) : overlay === "stats" ? (
              <StatsScreen onClose={() => setOverlay(null)} />
            ) : overlay === "adhkar" ? (
              <AdhkarScreen onClose={() => setOverlay(null)} />
            ) : overlay === "wallpapers" ? (
              <WallpapersScreen onClose={() => setOverlay(null)} />
            ) : overlay === "alarm" ? (
              <AlarmScreen onClose={() => setOverlay(null)} />
            ) : overlay === "assistant" ? (
              <Assistant />
            ) : overlay === "timer" ? (
              <Timer key={`timer-${visit}`} onClose={() => setOverlay(null)} />
            ) : overlay === "support" ? (
              <Support onClose={() => setOverlay(null)} />
            ) : overlay === "announcements" ? (
              <Announcements />
            ) : overlay === "students" ? (
              <Chat subject={room?.key ?? null} title={room?.name ?? "دردشة الطلاب"} />
            ) : overlay === "notes" ? (
              <NotesScreen />
            ) : overlay === "hadith" ? (
              <HadithScreen />
            ) : tab === "home" ? (
              <Home
                onOpenBook={openBook}
                onStartSession={() => setOverlay("tools")}
                onOpenLibrary={() => go("library")}
                onOpenReviews={() => go("reviews")}
                onOpenChat={() => go("chat")}
                onOpenAssistant={() => setOverlay("assistant")}
                onOpenSupport={() => setOverlay("support")}
                onOpenAccount={() => go("account")}
                onOpenNotes={() => setOverlay("notes")}
                onOpenHadith={() => setOverlay("hadith")}
                onOpenQuran={() => setOverlay("hadith")}
              />
            ) : tab === "library" ? (
              <Library onOpen={openBook} onOpenNotes={() => setOverlay("notes")} onOpenHadith={() => setOverlay("hadith")} />
            ) : tab === "reviews" ? (
              <Reviews />
            ) : overlay === "account" ? (
              <Settings
                onOpenLibrary={() => { setOverlay(null); go("library"); }}
                onSupport={() => setOverlay("support")}
              />
            ) : tab === "study" ? (
              <StudyScreen
                onTimer={() => setOverlay("timer")}
                onQuiz={() => setOverlay("assistant")}
                onExam={() => setOverlay("assistant")}
                onCorrect={() => setOverlay("assistant")}
                onAlarm={() => setOverlay("alarm")}
                onSign={() => setOverlay("assistant")}
              />
            ) : tab === "chat" ? (
              <ChatList
                onOpenAssistant={() => setOverlay("assistant")}
                onOpenRoom={(r) => {
                  setRoom({ key: r.key, name: r.name });
                  setOverlay("students");
                }}
              />
            ) : (
              <Settings onOpenLibrary={() => go("library")} onSupport={() => setOverlay("support")} />
            )}
          </View>

          <SideDrawer
            width={Math.round(winW * 0.78)}
            armed={drawerArmed}
            onArmedChange={setDrawerArmed}
            onClose={() => setDrawerArmed(false)}
            items={[
              { key: "home", label: "الرئيسية", icon: "home", onPress: () => go("home") },
              { key: "library", label: "المكتبة", icon: "book-open", onPress: () => go("library") },
              { key: "reviews", label: "المراجعات", icon: "film", onPress: () => go("reviews") },
              { key: "chat", label: "الدردشة", icon: "message-circle", onPress: () => go("chat") },
              { key: "tools", label: "أدواتي", icon: "grid", onPress: () => setOverlay("tools") },
              { key: "announcements", label: "الإعلانات", icon: "bell", onPress: () => setOverlay("announcements") },
              { key: "account", label: "تثبيت التطبيق", icon: "download", onPress: () => go("account") },
            ]}
          />

          {!fullScreen && <G4Nav active={navActive} onChange={go} onLongPressHome={() => setDrawerArmed(true)} />}
          <DialogHost />
        </>
      )}
    </View>
  );
}

/** الإعلانات — نفس جدول المنصة، بشكل كروت g4. */
function Announcements() {
  const { C } = useTheme();
  const [rows, setRows] = useState<Announcement[]>([]);
  useEffect(() => {
    fetchAnnouncements(30).then(setRows);
  }, []);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 10 }}>
      <Title>الإعلانات 📢</Title>
      {rows.length === 0 && <Text style={{ fontFamily: FONT.body, color: C.muted, textAlign: "right" }}>مفيش إعلانات دلوقتي.</Text>}
      {rows.map((a) => (
        <Card key={a.id} style={{ padding: 14, gap: 6 }}>
          {!!a.title && <Text style={{ fontFamily: FONT.xbold, fontSize: 15, color: C.ink, textAlign: "right" }}>{a.title}</Text>}
          <Text style={{ fontFamily: FONT.body, fontSize: 13.5, lineHeight: 24, color: C.muted, textAlign: "right" }}>{a.content}</Text>
          <Text style={{ fontFamily: FONT.body, fontSize: 11.5, color: C.muted, textAlign: "right" }}>
            {new Date(a.created_at).toLocaleDateString("ar-EG")}
          </Text>
        </Card>
      ))}
    </ScrollView>
  );
}

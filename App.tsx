import { alertDialog } from "./src/ui/dialog";
import { DialogHost } from "./src/ui/dialog";
import { useFullscreen } from "./src/ui/fullscreen";
import { GlowBackground } from "./src/components/Glow";
import React, { useEffect, useMemo, useState } from "react";
import { Animated, BackHandler, ActivityIndicator, Alert, Dimensions, I18nManager, Linking, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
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
import HomeMock from "./src/screens/HomeMock";
import Library from "./src/screens/Library";
import Reviews from "./src/screens/Reviews";
import Timer from "./src/screens/Timer";
import Chat from "./src/screens/Chat";
import ChatList from "./src/screens/ChatList";
import Assistant from "./src/screens/Assistant";
import MyExams from "./src/screens/MyExams";
import Support from "./src/screens/Support";
import Settings from "./src/screens/Settings";
import StudyScreen from "./src/screens/StudyScreen";
import NotesScreen from "./src/screens/NotesScreen";
import HadithScreen from "./src/screens/HadithScreen";
import Reader from "./src/screens/Reader";
import { ScreenBar, TabKey } from "./src/chrome";
import { AppHeader, BottomNav, NAV_SPACE } from "./src/chrome";
import ToolsScreen from "./src/screens/ToolsScreen";
import PrayerScreen from "./src/screens/PrayerScreen";
import StatsScreen from "./src/screens/StatsScreen";
import AdhkarScreen from "./src/screens/AdhkarScreen";
import MorningAdhkar, { shouldShowMorningAdhkar } from "./src/screens/MorningAdhkar";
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

type Overlay = "notes" | "hadith" | "students" | "account" | "assistant" | "timer" | "support" | "announcements" | "tools" | "prayer" | "stats" | "adhkar" | "wallpapers" | "alarm" | "myexams" | null;

function Shell() {
  const { C, themeId, setTheme, mix } = useTheme();
  const insets = useSafeAreaInsets();
  const fullScreen = useFullscreen();
  const [session, setSession] = useState<Session | null>(null);
  const [morning, setMorning] = useState(false);

  // أذكار الصباح: مرة واحدة في اليوم، ومسلم بس (نفس قاعدة تاب الآيات)
  useEffect(() => {
    if (!session) return;
    void shouldShowMorningAdhkar().then((v) => {
      if (v) setMorning(true);
    });
  }, [session]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<TabKey>("home");
  const [visit, setVisit] = useState(0);
  const [reading, setReading] = useState<{ uri: string; title: string; slug?: string } | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [inAppFull, setInAppFull] = useState(false);
  const [unread, setUnread] = useState(0);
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
      if (overlay) { setOverlay(null); return true; }
      if (tab !== "home") { setTab("home"); return true; }
      return false;
    });
    return () => sub.remove();
  }, [reading, overlay, tab]);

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

  const openBook = (uri: string, title: string, slug?: string) => setReading({ uri, title, slug });

  // عنوان الشريط العلوي + سلوك سهم الرجوع لكل شاشة
  const SITE = "https://www.mansitk.workers.dev";
  const OVERLAY_TITLES: Record<string, string> = {
    account: "حسابي",
    myexams: "امتحاناتي",
    assistant: "أبو العريف",
    students: room?.name ?? "دردشة الطلاب",
    notes: "ملاحظاتي",
    hadith: "أحاديث وآيات",
    tools: "أدواتي",
    prayer: "مواقيت الصلاة",
    stats: "إحصائياتي",
    adhkar: "أذكار",
    wallpapers: "خلفيات",
    alarm: "المنبه",
    support: "نفسي ومعنوي",
    announcements: "الإعلانات",
    timer: "جلسة تركيز",
  };
  const TAB_TITLES: Record<string, string> = {
    home: "الرئيسية",
    library: "المكتبة",
    study: "ذاكر",
    reviews: "المراجعات",
    chat: "الدردشة",
  };
  const isHome = !overlay && tab === "home" && !reading;
  const barTitle = overlay ? OVERLAY_TITLES[overlay] ?? "" : TAB_TITLES[tab] ?? "الرئيسية";
  // الرجوع: من الشاشة الفرعية لأبوها، ومن أي تاب للرئيسية
  const barBack = () => (overlay ? setOverlay(null) : go("home"));

  return (
    <Animated.View style={{ flex: 1, backgroundColor: mix("bg") }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {!reading && <GlowBackground />}

      {morning ? (
        <MorningAdhkar onDone={() => setMorning(false)} />
      ) : reading ? (
        <Reader uri={reading.uri} title={reading.title} slug={reading.slug} onClose={() => { setReading(null); setVisit((v) => v + 1); }} />
      ) : (
        <>
          {/* الهيدر والستارة طبقة فوق المحتوى: الكروت بتعدي وراها وهي بتتحرك */}
          {!fullScreen && (!overlay || overlay === "account") && !(tab === "home" || tab === "library") && (
            <View style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 30, elevation: 30 }} pointerEvents="box-none">
              <AppHeader unread={unread} onAccount={() => setOverlay("account")} />
            </View>
          )}
      {!fullScreen && !!overlay && overlay !== "account" && overlay !== "myexams" && <ScreenBar title={barTitle} onBack={barBack} />}

          <View style={{ flex: 1, paddingTop: !overlay && !isHome && tab !== "library" ? insets.top + 64 : 0, paddingBottom: !overlay && !fullScreen ? NAV_SPACE : insets.bottom }}>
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
            ) : overlay === "myexams" ? (
              <MyExams onClose={() => setOverlay(null)} />
            ) : overlay === "announcements" ? (
              <Announcements />
            ) : overlay === "students" ? (
              <Chat subject={room?.key ?? null} title={room?.name ?? "دردشة الطلاب"} />
            ) : overlay === "notes" ? (
              <NotesScreen />
            ) : overlay === "hadith" ? (
              <HadithScreen />
            ) : tab === "home" ? (
              <HomeMock
                onOpenTimer={() => setOverlay("timer")}
                onOpenAlarm={() => setOverlay("alarm")}
                onOpenNotes={() => setOverlay("notes")}
                onOpenHadith={() => setOverlay("hadith")}
                onOpenAccount={() => setOverlay("account")}
              />
            ) : false ? (
              <Home
                onOpenBook={openBook}
                onStartSession={() => setOverlay("tools")}
                onOpenLibrary={() => go("library")}
                onOpenReviews={() => go("reviews")}
                onOpenChat={() => go("chat")}
                onOpenStudy={() => go("study")}
                onOpenAssistant={() => setOverlay("assistant")}
                onOpenTools={() => setOverlay("tools")}
                onOpenAccount={() => setOverlay("account")}
                onOpenSupport={() => setOverlay("support")}
                onOpenNotes={() => setOverlay("notes")}
                onOpenHadith={() => setOverlay("hadith")}
                onOpenQuran={() => setOverlay("hadith")}
              />
            ) : tab === "library" ? (
              <Library onOpen={openBook} onOpenNotes={() => setOverlay("notes")} onOpenHadith={() => setOverlay("hadith")} />
            ) : tab === "reviews" ? (
              <Reviews onFullscreen={setInAppFull} />
            ) : overlay === "account" ? (
              <Settings
                onOpenLibrary={() => { setOverlay(null); go("library"); }}
                onSupport={() => setOverlay("support")}
              />
            ) : tab === "study" ? (
              <StudyScreen
                onTimer={() => setOverlay("timer")}
                onQuiz={() => setOverlay("assistant")}
                onExam={() => setOverlay("myexams")}
                onCorrect={() => go("reviews")}
                onAlarm={() => setOverlay("alarm")}
                onSign={() => Linking.openURL(`${SITE}/learn-sign`)}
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


          {!overlay && !fullScreen && !reading && !inAppFull && (
            <BottomNav active={tab} onChange={(k) => go(k)} bottomInset={insets.bottom} />
          )}
          <DialogHost />
        </>
      )}
    </Animated.View>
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

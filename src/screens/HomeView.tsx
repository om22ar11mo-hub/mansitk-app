import React from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { GlassSurface, PressScale } from "../glass";
import { BookRow, Btn, Card, HeroCard, NoticeBanner, NoticeData, Quick, SearchBox, SectionHead, Small, T, TeacherCard, Tile, F, shadowCard } from "../parity";

export type DailyData = {
  prayer?: { label: string; time: string; inMinutes: number } | null;
  minutesToday?: number;
  goalMinutes?: number;
  streakDays?: number;
};

export type HomeData = {
  notice?: NoticeData | null;
  daily?: DailyData | null;
  lastRead?: { title: string; page: number; pages: number } | null;
  books: { title: string; subject: string }[];
  teachers: { name: string; subject: string; initial: string }[];
  dua: { text: string; source: string; chips: string[] };
  subjects: string[];
};

type Props = {
  data: HomeData;
  plant?: any;
  onSearch?: (q: string) => void;
  onOpenBook?: () => void;
  onOpenLibrary?: () => void;
  onOpenAssistant?: () => void;
  onOpenTimer?: () => void;
  onOpenTeachers?: () => void;
  onOpenNotes?: () => void;
  onOpenHadith?: () => void;
  onOpenQuran?: () => void;
  onOpenSign?: () => void;
  onOpenPeer?: () => void;
  onOpenSubject?: (s: string) => void;
  onAddSubject?: () => void;
  onExplain?: () => void;
  onCorrect?: () => void;
  onQuiz?: () => void;
  onDismissNotice?: () => void;
};

const QUICK_1 = [
  { key: "notes", icon: "edit-3", label: "ملاحظاتي" },
  { key: "hadith", icon: "book", label: "أحاديث" },
  { key: "quran", icon: "moon", label: "آيات" },
  { key: "sign", icon: "message-circle", label: "لغة الإشارة" },
];

const QUICK_2 = [
  { key: "explain", icon: "mic", label: "اشرح بالمايك" },
  { key: "add", icon: "plus", label: "أضف مادة" },
  { key: "correct", icon: "edit-2", label: "صحّح لي" },
  { key: "quiz", icon: "target", label: "اختبرني" },
];

export default function HomeView(props: Props) {
  const { data } = props;
  const [q, setQ] = React.useState("");
  const [noticeOff, setNoticeOff] = React.useState(false);
  const [duaOff, setDuaOff] = React.useState(false);

  const quickPress = (key: string) => {
    if (key === "notes") props.onOpenNotes?.();
    else if (key === "hadith") props.onOpenHadith?.();
    else if (key === "quran") props.onOpenQuran?.();
    else if (key === "sign") props.onOpenSign?.();
    else if (key === "explain") props.onExplain?.();
    else if (key === "add") props.onAddSubject?.();
    else if (key === "correct") props.onCorrect?.();
    else props.onQuiz?.();
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      {!noticeOff && !!data.notice && (
        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <Card style={{ padding: 12 }}>
            <NoticeBanner {...data.notice} onClose={() => setNoticeOff(true)} />
          </Card>
        </View>
      )}

      <View style={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 32 }}>
        <SearchBox value={q} onChange={setQ} placeholder="ابحث في المنصة كلها..." />

        {!duaOff && (
          <View
            style={{
              marginTop: 16,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: T.duaBorder,
              backgroundColor: T.duaBg,
              flexDirection: "row-reverse",
              alignItems: "flex-start",
              gap: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
          >
            <Feather name="moon" size={15} color={T.brick} style={{ marginTop: 3 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 13.5, lineHeight: 24, color: T.ink, textAlign: "right" }}>{data.dua.text}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 10.5, color: T.placeholder, textAlign: "right", marginTop: 4 }}>{data.dua.source}</Text>
              <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                {data.dua.chips.map((c) => (
                  <View key={c} style={{ borderRadius: 999, backgroundColor: T.glass, paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.teal }}>{c}</Text>
                  </View>
                ))}
              </View>
            </View>
            <Pressable onPress={() => setDuaOff(true)} hitSlop={8} style={{ padding: 4 }}>
              <Feather name="x" size={14} color={T.placeholder} />
            </Pressable>
          </View>
        )}


        {!!data.daily && <DailyBlock daily={data.daily} lastRead={data.lastRead} onOpenBook={props.onOpenBook} onOpenTimer={props.onOpenTimer} />}

        <View style={{ marginTop: 16, gap: 11 }}>
          <View style={{ flexDirection: "row-reverse", gap: 11 }}>
            <PressScale onPress={props.onOpenLibrary} style={{ flex: 1 }}><Tile icon="book-open" label="المكتبة" /></PressScale>
            <PressScale onPress={props.onOpenAssistant} style={{ flex: 1 }}><Tile icon="cpu" label="أبو العريف" /></PressScale>
          </View>
          <View style={{ flexDirection: "row-reverse", gap: 11 }}>
            <PressScale onPress={props.onOpenTimer} style={{ flex: 1 }}><Tile icon="target" label="مساعد الدراسة" /></PressScale>
            <PressScale onPress={props.onOpenTeachers} style={{ flex: 1 }}><Tile icon="users" label="المدرسين" /></PressScale>
          </View>
        </View>

        <View style={{ marginTop: 16, flexDirection: "row-reverse", gap: 8 }}>
          {QUICK_1.map((x) => (
            <Quick key={x.key} icon={x.icon} label={x.label} onPress={() => quickPress(x.key)} />
          ))}
        </View>

        <Pressable
          onPress={props.onOpenPeer}
          style={[
            { marginTop: 16, borderRadius: 24, backgroundColor: T.surface2, borderWidth: 1, borderColor: T.glassLine, padding: 16, flexDirection: "row-reverse", alignItems: "center", gap: 12 },
            shadowCard,
          ]}
        >
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: T.card, alignItems: "center", justifyContent: "center" }}>
            <Feather name="user" size={24} color={T.brick} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.ink, textAlign: "right" }}>الزميل</Text>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right" }}>عنده سؤال ليك — اشرحله وأنا أسمعك</Text>
          </View>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: T.brick }} />
        </Pressable>

        <SectionHead title="شات المواد" action="كل المواد" onPress={props.onOpenLibrary} style={{ marginTop: 24, marginBottom: 10 }} />
        <Small style={{ marginBottom: 10 }}>اسأل أو اشرح — وأنا معاك.</Small>

        <View style={{ gap: 11 }}>
          {[0, 2].map((start) => (
            <View key={start} style={{ flexDirection: "row-reverse", gap: 11 }}>
              {data.subjects.slice(start, start + 2).map((s) => (
                <Pressable
                  key={s}
                  onPress={() => props.onOpenSubject?.(s)}
                  style={[{ flex: 1, minHeight: 104, backgroundColor: T.card, borderRadius: 16, alignItems: "center", justifyContent: "center", gap: 6, padding: 12 }, shadowCard]}
                >
                  <Feather name="plus" size={26} color={T.brick} />
                  <Text numberOfLines={2} style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink, textAlign: "center" }}>{s}</Text>
                  <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.placeholder }}>ضيفها وابدأ</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>

        <View style={{ marginTop: 16, flexDirection: "row-reverse", gap: 8 }}>
          {QUICK_2.map((x) => (
            <Quick key={x.key} icon={x.icon} label={x.label} onPress={() => quickPress(x.key)} />
          ))}
        </View>

        <SectionHead title="أحدث الكتب" action="كل المكتبة" onPress={props.onOpenLibrary} style={{ marginTop: 24, marginBottom: 10 }} />
        <View style={{ gap: 10 }}>
          {data.books.map((b, i) => (
            <BookRow key={`${b.title}-${i}`} title={b.title} subject={b.subject} onPress={props.onOpenLibrary} />
          ))}
        </View>

        <TitleBlock>قنوات المدرسين</TitleBlock>
        <View style={{ gap: 10, marginTop: 10 }}>
          {[0, 2].map((start) => (
            <View key={start} style={{ flexDirection: "row-reverse", gap: 10 }}>
              {data.teachers.slice(start, start + 2).map((t, i) => (
                <TeacherCard key={`${t.name}-${i}`} name={t.name} subject={t.subject} initial={t.initial} onPress={props.onOpenTeachers} />
              ))}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function TitleBlock({ children }: { children: React.ReactNode }) {
  return <Text style={{ fontFamily: F.display, fontSize: 22, lineHeight: 32, color: T.ink, textAlign: "right", marginTop: 24 }}>{children}</Text>;
}

/** «يومي» — الصلاة الجاية، هدف المذاكرة، الشعلة، وكمّل من مكانك. */
function DailyBlock({
  daily,
  lastRead,
  onOpenBook,
  onOpenTimer,
}: {
  daily: DailyData;
  lastRead?: { title: string; page: number; pages: number } | null;
  onOpenBook?: () => void;
  onOpenTimer?: () => void;
}) {
  const goal = daily.goalMinutes || 60;
  const done = Math.min(1, (daily.minutesToday || 0) / goal);
  return (
    <View style={{ marginTop: 20 }}>
      <SectionHead title="يومي" />
      <View style={{ flexDirection: "row-reverse", gap: 10, marginTop: 10 }}>
        <View style={[{ flex: 1, backgroundColor: T.card, borderRadius: 18, borderWidth: 1, borderColor: T.glassLine, padding: 12, gap: 6 }, shadowCard]}>
          <Feather name="clock" size={18} color={T.brick} />
          <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.inkSoft, textAlign: "right" }}>الصلاة الجاية</Text>
          <Text numberOfLines={1} style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>
            {daily.prayer ? `${daily.prayer.label} · ${daily.prayer.time}` : "حدّد مدينتك"}
          </Text>
          <Text style={{ fontFamily: F.body, fontSize: 10.5, color: T.placeholder, textAlign: "right" }}>
            {daily.prayer ? (daily.prayer.inMinutes >= 60 ? `فاضل ${Math.floor(daily.prayer.inMinutes / 60)} س ${daily.prayer.inMinutes % 60} د` : `فاضل ${daily.prayer.inMinutes} د`) : "من الأدوات"}
          </Text>
        </View>

        <Pressable onPress={onOpenTimer} style={[{ flex: 1, backgroundColor: T.card, borderRadius: 18, borderWidth: 1, borderColor: T.glassLine, padding: 12, gap: 6 }, shadowCard]}>
          <Feather name="target" size={18} color={T.brick} />
          <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.inkSoft, textAlign: "right" }}>هدف المذاكرة</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>
            {Math.round(daily.minutesToday || 0)} دقيقة من {goal}
          </Text>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: T.surface2, overflow: "hidden" }}>
            <View style={{ width: `${Math.round(done * 100)}%`, height: 6, backgroundColor: T.brick }} />
          </View>
        </Pressable>

        <View style={[{ flex: 1, backgroundColor: T.card, borderRadius: 18, borderWidth: 1, borderColor: T.glassLine, padding: 12, gap: 6 }, shadowCard]}>
          <Feather name="zap" size={18} color={T.brick} />
          <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.inkSoft, textAlign: "right" }}>الشعلة</Text>
          <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>{daily.streakDays || 0} يوم</Text>
          <Text style={{ fontFamily: F.body, fontSize: 10.5, color: T.placeholder, textAlign: "right" }}>
            {daily.streakDays && daily.streakDays > 1 ? "كمّل ومتكسرهاش" : "ابدأ سلسلة"}
          </Text>
        </View>
      </View>

      {!!lastRead && (
        <Pressable
          onPress={onOpenBook}
          style={[{ marginTop: 10, borderRadius: 18, borderWidth: 1, borderColor: T.glassLine, backgroundColor: T.glass, padding: 12, flexDirection: "row-reverse", alignItems: "center", gap: 10 }, shadowCard]}
        >
          <Feather name="book-open" size={18} color={T.brick} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.inkSoft, textAlign: "right" }}>كمّل من مكانك</Text>
            <Text numberOfLines={1} style={{ fontFamily: F.bold, fontSize: 13, color: T.ink, textAlign: "right" }}>{lastRead.title}</Text>
          </View>
          <Text style={{ fontFamily: F.body, fontSize: 11, color: T.placeholder }}>
            {lastRead.pages ? `ص ${lastRead.page} / ${lastRead.pages}` : `ص ${lastRead.page}`}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

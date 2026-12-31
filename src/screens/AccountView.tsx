import React from "react";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Card, NoticeBanner, NoticeData, SelectBox, T, F, shadowCard } from "../parity";
import { GlassPanel, GlassSurface, GlassThemeSwitch } from "../glass";

export type AccountData = {
  notice?: NoticeData | null;
  name: string;
  initial: string;
  phone: string;
  grade: string;
  track: string;
  lang: string;
  id: string;
  email: string;
  downloads: { title: string; size: string }[];
  avatars: any[];
  themeId: string;
};

type Props = {
  data: AccountData;
  onSendCode?: () => void;
  onPickTheme?: (id: string) => void;
  onChangeLang?: () => void;
  onChangeReligion?: () => void;
  onSaveLang?: () => void;
  onOpenLibrary?: () => void;
  onRename?: (name: string) => void;
  onPickAvatar?: (i: number) => void;
  onUploadPhoto?: () => void;
  onSupport?: () => void;
  onWhatsApp?: (phone: string) => void;
  onInstall?: () => void;
  onStudyData?: () => void;
  onDhikr?: () => void;
  onCheckUpdate?: () => void;
  onEnableNotifications?: () => void;
  onLogout?: () => void;
};

const THEMES = [
  { id: "paper", label: "الشكل الحالي", sub: "التصميم الأزرق اللي المنصة ماشية بيه", dots: ["#3B6EF6", "#111827", "#F6ECDC"] },
  { id: "g4", label: "الشكل الجديد", sub: "كريمي وتيل وطوبي — الرئيسية والمكتبة", dots: ["#F6ECDC", "#1D5557", "#A63D22"] },
];

export default function AccountView(props: Props) {
  const [themeOpen, setThemeOpen] = React.useState(false);
  const { data } = props;
  const [name, setName] = React.useState(data.name);
  const [email, setEmail] = React.useState(data.email);
  const [noticeOff, setNoticeOff] = React.useState(false);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
      {!noticeOff && !!data.notice && (
        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <Card style={{ padding: 12 }}>
            <NoticeBanner {...data.notice} onClose={() => setNoticeOff(true)} />
          </Card>
        </View>
      )}

      <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 28 }}>
        {/* بيانات الطالب */}
        <Card style={{ padding: 20, alignItems: "center" }}>
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              borderWidth: 4,
              borderColor: "rgba(166,61,34,0.4)",
              backgroundColor: "rgba(166,61,34,0.2)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontFamily: F.xbold, fontSize: 30, color: T.brick }}>{data.initial}</Text>
          </View>
          <Text style={{ fontFamily: F.xbold, fontSize: 20, color: T.ink, textAlign: "center", marginTop: 12 }}>{data.name}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 14, color: T.inkSoft, textAlign: "center" }}>طالب مسجَّل في منصتك</Text>
          <Line>📱 {data.phone}</Line>
          <Line>{data.grade}</Line>
          <Line>📘 {data.track}</Line>
          <Line>{data.lang}</Line>
          <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, textAlign: "center", marginTop: 4 }}>ID: {data.id}</Text>
        </Card>

        {/* إيميل الاستعادة */}
        <Card style={{ padding: 16, marginTop: 16 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink, textAlign: "right" }}>📧 إيميل استعادة كلمة السر</Text>
          <Text style={{ fontFamily: F.body, fontSize: 11, lineHeight: 18, color: T.inkSoft, textAlign: "right", marginTop: 6 }}>
            لو نسيت كلمة السر، اللينك هيتبعت على الإيميل ده. لازم توثّقه بكود عشان محدش يقدر ياخد حسابك.
          </Text>
          <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 10 }}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="الإيميل"
              placeholderTextColor={T.inkSoft}
              style={{
                flex: 1,
                height: 36,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: T.inputBorder,
                paddingHorizontal: 12,
                fontFamily: F.body,
                fontSize: 13,
                color: T.ink,
                textAlign: "right",
              }}
            />
            <SmallBtn label="ابعت كود" onPress={props.onSendCode} />
          </View>
        </Card>

        {/* مفتاح الوضع الليلي الزجاجي (زي الفيديو المرجعي) */}
        <GlassSurface dark={data.themeId === "night" || data.themeId === "glow"} style={{ marginTop: 16, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: data.themeId === "night" || data.themeId === "glow" ? "#EAF3F1" : T.ink, textAlign: "right" }}>الوضع</Text>
            <Text style={{ fontFamily: F.body, fontSize: 11, color: data.themeId === "night" || data.themeId === "glow" ? "rgba(234,243,241,0.65)" : T.inkSoft, textAlign: "right" }}>
              {data.themeId === "night" || data.themeId === "glow" ? "غامق" : "فاتح"}
            </Text>
          </View>
          <GlassThemeSwitch
            dark={data.themeId === "night" || data.themeId === "glow"}
            onChange={(next) => props.onPickTheme?.(next ? "glow" : "paper")}
          />
        </GlassSurface>

        {/* شكل المنصة — بانل بيتفتح ويتقفل بحركة spring زي الفيديو المرجعي */}
        <View style={{ marginTop: 16 }}>
          <Pressable
            onPress={() => setThemeOpen((v) => !v)}
            style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4, paddingVertical: 6 }}
          >
            <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink, textAlign: "right" }}>شكل المنصة</Text>
            <Feather name={themeOpen ? "chevron-up" : "chevron-down"} size={18} color={T.inkSoft} />
          </Pressable>
        </View>
        <GlassPanel
          open={themeOpen}
          dark={data.themeId === "night" || data.themeId === "glow"}
          header={<View />}
        >
          <View style={{ padding: 4 }}>
          <Text style={{ fontFamily: F.body, fontSize: 11, lineHeight: 18, color: T.inkSoft, textAlign: "right", marginTop: 6 }}>
            اختار الشكل اللي يريحك. الاختيار بيتحفظ على الجهاز، والشكل الحالي هو الافتراضي.
          </Text>
          <View style={{ gap: 8, marginTop: 12 }}>
            {THEMES.map((th) => {
              const on = data.themeId === th.id;
              return (
                <Pressable
                  key={th.id}
                  onPress={() => props.onPickTheme?.(th.id)}
                  style={{
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    gap: 12,
                    borderRadius: 12,
                    padding: 12,
                    backgroundColor: on ? "rgba(166,61,34,0.10)" : T.surface,
                    borderWidth: on ? 2 : 1,
                    borderColor: on ? T.brick : T.border,
                  }}
                >
                  <View style={{ flexDirection: "row-reverse", gap: 4 }}>
                    {th.dots.map((d) => (
                      <View key={d} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: d, borderWidth: 1, borderColor: "rgba(0,0,0,0.10)" }} />
                    ))}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.bold, fontSize: 13, color: T.ink, textAlign: "right" }}>{th.label}</Text>
                    <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, textAlign: "right" }}>{th.sub}</Text>
                  </View>
                  {on && (
                    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
                      <Feather name="check" size={14} color={T.onBrick} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
          </View>
        </GlassPanel>

        {/* لغة الدراسة والديانة */}
        <Card style={{ padding: 16, marginTop: 16, gap: 10 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink, textAlign: "right" }}>لغة الدراسة والديانة</Text>
          <Text style={{ fontFamily: F.body, fontSize: 11, lineHeight: 18, color: T.inkSoft, textAlign: "right" }}>
            لغة الدراسة بتحدد لغة الشرح والمصطلحات في المساعد والمحتوى (الأزرار بتفضل عربي). الديانة بتتستخدم لمحتوى مادة الدين بس ومش بتظهر لأي حد تاني.
          </Text>
          <SelectBox value="عربي" onPress={props.onChangeLang} />
          <SelectBox value="مسلم" onPress={props.onChangeReligion} />
          <PrimaryBtn label="حفظ لغة الدراسة والديانة" onPress={props.onSaveLang} full />
        </Card>

        {/* اللي نزّلته */}
        <Card style={{ padding: 16, marginTop: 16 }}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink }}>اللي نزّلته</Text>
            <Feather name="download" size={16} color={T.inkSoft} />
          </View>
          <Text style={{ fontFamily: F.body, fontSize: 11, lineHeight: 18, color: T.inkSoft, textAlign: "right", marginBottom: 12 }}>
            الملفات دي محفوظة على جهازك وبتفتح من غير إنترنت.
          </Text>
          {data.downloads.length === 0 ? (
            <View style={{ backgroundColor: T.surface, borderRadius: 12, padding: 16, alignItems: "center" }}>
              <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink }}>لسه ما نزّلتش حاجة</Text>
              <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, marginTop: 4 }}>ابدأ من المكتبة.</Text>
              <Pressable
                onPress={props.onOpenLibrary}
                style={{ backgroundColor: T.chip, borderRadius: 8, paddingHorizontal: 12, height: 34, justifyContent: "center", marginTop: 12 }}
              >
                <Text style={{ fontFamily: F.xbold, fontSize: 12, color: T.softInk }}>روح للمكتبة</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              {data.downloads.map((d) => (
                <View key={d.title} style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, backgroundColor: T.surface, borderRadius: 12, padding: 10 }}>
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: T.iconBox, alignItems: "center", justifyContent: "center" }}>
                    <Feather name="file-text" size={16} color={T.teal} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ fontFamily: F.bold, fontSize: 13, color: T.ink, textAlign: "right" }}>{d.title}</Text>
                    <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, textAlign: "right" }}>{d.size}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>

        {/* الاسم والصورة */}
        <Card style={{ padding: 16, marginTop: 16, gap: 12 }}>
          <View style={{ flexDirection: "row-reverse", gap: 8 }}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="الاسم"
              placeholderTextColor={T.inkSoft}
              style={{
                flex: 1,
                height: 36,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: T.inputBorder,
                paddingHorizontal: 12,
                fontFamily: F.body,
                fontSize: 13,
                color: T.ink,
                textAlign: "right",
              }}
            />
            <SmallBtn label="تغيير الاسم" onPress={() => props.onRename?.(name)} />
          </View>
          <View>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: T.ink, textAlign: "right", marginBottom: 8 }}>اختر أفاتار جاهز</Text>
            <View style={{ flexDirection: "row-reverse", gap: 12 }}>
              {data.avatars.map((src, i) => (
                <Pressable
                  key={i}
                  onPress={() => props.onPickAvatar?.(i)}
                  style={{ flex: 1, aspectRatio: 1, borderRadius: 999, overflow: "hidden", borderWidth: 2, borderColor: T.border }}
                >
                  <Image source={src} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                </Pressable>
              ))}
            </View>
          </View>
          <View>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: T.ink, textAlign: "right", marginBottom: 6 }}>أو ارفع صورة من جهازك</Text>
            <Pressable
              onPress={props.onUploadPhoto}
              style={{ height: 36, borderRadius: 6, borderWidth: 1, borderColor: T.inputBorder, justifyContent: "center", paddingHorizontal: 12 }}
            >
              <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right" }}>اختر صورة…</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={props.onSupport}
            style={{ backgroundColor: T.chip, borderRadius: 12, minHeight: 40, alignItems: "center", justifyContent: "center" }}
          >
            <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.softInk }}>🎧 الدعم الفني</Text>
          </Pressable>
        </Card>

        {/* تواصل مع المطورين */}
        <Text style={{ fontFamily: F.xbold, fontSize: 16, color: T.ink, textAlign: "right", marginTop: 24, marginBottom: 8 }}>📞 تواصل مع المطورين</Text>
        <View style={{ gap: 8 }}>
          {[
            { name: "عمر مصطفى", phone: "01552003888" },
            { name: "علاء عبد الحميد", phone: "01023680365" },
          ].map((p) => (
            <View key={p.phone} style={[{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 10, backgroundColor: T.card, borderRadius: 16, padding: 12 }, shadowCard]}>
              <View>
                <Text style={{ fontFamily: F.bold, fontSize: 14, color: T.ink, textAlign: "right" }}>{p.name}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right" }}>{p.phone}</Text>
              </View>
              <Pressable
                onPress={() => props.onWhatsApp?.(p.phone)}
                style={{ backgroundColor: T.chip, borderRadius: 8, paddingHorizontal: 12, height: 34, justifyContent: "center" }}
              >
                <Text style={{ fontFamily: F.xbold, fontSize: 12, color: T.softInk }}>واتساب</Text>
              </Pressable>
            </View>
          ))}
        </View>

        {/* التطبيق على جهازك */}
        <Card style={{ padding: 16, marginTop: 20 }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink, textAlign: "right" }}>📲 التطبيق على جهازك</Text>
          <Text style={{ fontFamily: F.body, fontSize: 11, lineHeight: 18, color: T.inkSoft, textAlign: "right", marginTop: 4, marginBottom: 12 }}>
            ثبّت «منصتك» على شاشتك الرئيسية، وحمّل الكتب اللي محتاجها عشان تفتح من غير إنترنت.
          </Text>
          <PrimaryBtn label="ثبّت التطبيق" onPress={props.onInstall} full />
        </Card>

        <FlatRow label="بياناتي الدراسية" onPress={props.onStudyData} />
        <FlatRow label="🕌 تذكير بالذكر" pill="مفعّل" onPress={props.onDhikr} />

        <Card style={{ padding: 16, marginTop: 20 }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink, textAlign: "right" }}>🔄 تحديث التطبيق</Text>
          <Pressable
            onPress={props.onCheckUpdate}
            style={{ marginTop: 8, backgroundColor: T.surface, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, alignItems: "center" }}
          >
            <Text style={{ fontFamily: F.bold, fontSize: 12, color: T.ink }}>ابحث عن تحديث</Text>
          </Pressable>
        </Card>

        <Card style={{ padding: 16, marginTop: 20 }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink, textAlign: "right" }}>🔔 الإشعارات</Text>
          <Text style={{ fontFamily: F.body, fontSize: 11, lineHeight: 18, color: T.inkSoft, textAlign: "right", marginTop: 4, marginBottom: 12 }}>
            فعّل الإشعارات عشان يوصلك جديد المنصة أول ما ينزل.
          </Text>
          <PrimaryBtn label="فعّل الإشعارات" onPress={props.onEnableNotifications} full />
        </Card>

        <Pressable
          onPress={props.onLogout}
          style={{ marginTop: 12, backgroundColor: T.brick, borderRadius: 12, minHeight: 46, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.onBrick }}>تسجيل الخروج</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Line({ children }: { children: React.ReactNode }) {
  return <Text style={{ fontFamily: F.body, fontSize: 12, lineHeight: 20, color: T.inkSoft, textAlign: "center" }}>{children}</Text>;
}

function SmallBtn({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[{ backgroundColor: T.brick, borderRadius: 12, height: 36, paddingHorizontal: 16, justifyContent: "center" }, shadowCard]}
    >
      <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.onBrick }}>{label}</Text>
    </Pressable>
  );
}

function PrimaryBtn({ label, onPress, full }: { label: string; onPress?: () => void; full?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={[{ backgroundColor: T.brick, borderRadius: 12, height: 40, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 }, full ? { alignSelf: "stretch" } : null, shadowCard]}
    >
      <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.onBrick }}>{label}</Text>
    </Pressable>
  );
}

function FlatRow({ label, pill, onPress }: { label: string; pill?: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[{ marginTop: 20, backgroundColor: T.glass, borderRadius: 18, borderWidth: 1, borderColor: T.glassLine, padding: 16, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }]}
    >
      <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink }}>{label}</Text>
      {!!pill && (
        <View style={{ borderRadius: 999, backgroundColor: "rgba(166,61,34,0.15)", paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.brick }}>{pill}</Text>
        </View>
      )}
    </Pressable>
  );
}

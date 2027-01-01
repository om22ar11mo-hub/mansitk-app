import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { F, T } from "../parity";
import EmailCard from "./EmailCard";
import { alarmAvailable, playAlarmPreview, stopAlarmPreview } from "../lib/alarm";
import type { AccountEmailApi } from "../lib/accountEmail";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../theme";
import { NAV_SPACE } from "../chrome";
import { Ic } from "../design/FeatherIcon";

export type AccountData = {
  notice?: any;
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
  fajrAlarm?: boolean;
  onFajrAlarm?: () => void;
  onLogout?: () => void;
  emailApi?: AccountEmailApi;
};

const CREAM = "#F5ECDB";
const INK = "#2A2018";
const MUTED = "#75665A";

/** حسابي — زي صورة عمر: الاسم وتحته المسار، وكروت بتفتح وتقفل. */
export default function AccountView(props: Props) {
  const { data } = props;
  const insets = useSafeAreaInsets();
  const { C } = useTheme();
  const [open, setOpen] = useState<string | null>("study");
  const [playing, setPlaying] = useState(false);

  const testSound = async () => {
    if (playing) {
      await stopAlarmPreview();
      setPlaying(false);
      return;
    }
    const ok = await playAlarmPreview(5);
    if (!ok) return;
    setPlaying(true);
    setTimeout(() => setPlaying(false), 5200);
  };

  // «—» و«-» مش بيانات: بنشيلهم بدل ما نعرض «— · —»
  const clean = (v?: string | null) => (v && !/^[\s—–-]+$/.test(v) ? v : "");
  const line = [clean(data.grade), clean(data.track), clean(data.lang)].filter(Boolean).join(" · ");

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: NAV_SPACE + 8 }} showsVerticalScrollIndicator={false}>
      <View style={{ height: insets.top + 84 }} />

      {/* الاسم */}
      <View style={{ alignItems: "center", marginTop: 2, paddingHorizontal: 16 }}>
        <Text numberOfLines={1} style={{ fontFamily: F.xbold, fontSize: 26, lineHeight: 40, color: C.creamText }}>{data.name || "طالب"}</Text>
      </View>
      <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 22, color: C.creamText, opacity: 0.72, textAlign: "right", paddingHorizontal: 16, marginTop: 6 }}>
        {line || "بياناتك الدراسية: مش محددة"}
      </Text>

      {/* دراستي */}
      <Card>
        <Pressable onPress={() => setOpen(open === "study" ? null : "study")} style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 16, color: INK }}>دراستي</Text>
          <Ic name={open === "study" ? "chevron-up" : "chevron-down"} size={19} color={MUTED} />
        </Pressable>
      </Card>

      {open === "study" && (
        <Card style={{ marginTop: 8 }}>
          <Row label="بياناتي الدراسية" value={line || "مش متسجلة"} onPress={props.onStudyData} first />
          <Row label="اللي نزلته" value={data.downloads.length ? `${data.downloads.length} ملف` : "مفيش"} onPress={props.onOpenLibrary} />
          <Row label="اسمي" value={data.name || "طالب"} onPress={() => props.onRename?.(data.name)} />
        </Card>
      )}

      {/* الإعدادات */}
      <Card style={{ marginTop: 12 }}>
        <Pressable onPress={() => setOpen(open === "settings" ? null : "settings")} style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 16, color: INK }}>الإعدادات</Text>
          <Ic name={open === "settings" ? "chevron-up" : "chevron-down"} size={19} color={MUTED} />
        </Pressable>
      </Card>
      {open === "settings" && (
        <Card style={{ marginTop: 8 }}>
          <Row label="الإشعارات" value="مفعّلة" onPress={props.onEnableNotifications} first />
          <Row label="صحيني يا" value={props.fajrAlarm ? "شغّال — الفجر" : "مقفول"} onPress={props.onFajrAlarm} />
          <Row label="التذكير بالذكر" value="مفعّل" onPress={props.onDhikr} />
          <Row label="لغة الدراسة" value={data.lang || "عربي"} onPress={props.onChangeLang} />
          <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, gap: 10 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: INK }}>صوت المنبه</Text>
            <Pressable onPress={testSound} style={{ backgroundColor: playing ? T.tealDeep : T.brick, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
              <Ic name={playing ? "square" : "volume-2"} size={14} color={CREAM} />
              <Text style={{ fontFamily: F.xbold, fontSize: 12, color: CREAM }}>{playing ? "وقّف" : "اسمع الصوت"}</Text>
            </Pressable>
          </View>
          {!alarmAvailable() && <Text style={{ fontFamily: F.body, fontSize: 11, color: MUTED, paddingBottom: 8 }}>الصوت بيشتغل في نسخة الأندرويد بس.</Text>}
          <EmailCard api={props.emailApi} />
        </Card>
      )}

      {/* المساعدة */}
      <Card style={{ marginTop: 12 }}>
        <Pressable onPress={() => setOpen(open === "help" ? null : "help")} style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 16, color: INK }}>المساعدة</Text>
          <Ic name={open === "help" ? "chevron-up" : "chevron-down"} size={19} color={MUTED} />
        </Pressable>
      </Card>
      {open === "help" && (
        <Card style={{ marginTop: 8 }}>
          <Row label="تواصل معانا" onPress={props.onSupport} first />
          <Row label="دعم على واتساب" value="على طول" onPress={() => props.onWhatsApp?.(data.phone)} />
        </Card>
      )}

      {/* تسجيل الخروج */}
      <Pressable onPress={props.onLogout} style={{ marginHorizontal: 16, marginTop: 12, borderRadius: 20, backgroundColor: CREAM, paddingVertical: 17, alignItems: "center" }}>
        <Text style={{ fontFamily: F.xbold, fontSize: 15, color: T.brick }}>تسجيل الخروج</Text>
      </Pressable>
    </ScrollView>
  );
}

function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[{ marginHorizontal: 16, borderRadius: 20, backgroundColor: CREAM, paddingHorizontal: 16, paddingVertical: 15 }, style]}>{children}</View>;
}

function Row({ label, value, onPress, first }: { label: string; value?: string; onPress?: () => void; first?: boolean }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, gap: 12, borderTopWidth: first ? 0 : 1, borderTopColor: "#E6D6C2" }}>
      <Text numberOfLines={1} style={{ fontFamily: F.bold, fontSize: 13.5, color: INK, flexShrink: 0 }}>{label}</Text>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6, flexShrink: 1 }}>
        {!!value && <Text numberOfLines={1} ellipsizeMode="tail" style={{ fontFamily: F.body, fontSize: 12.5, color: MUTED, flexShrink: 1, textAlign: "left" }}>{value}</Text>}
        <Ic name="chevron-left" size={15} color={MUTED} />
      </View>
    </Pressable>
  );
}

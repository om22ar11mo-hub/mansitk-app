import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { T, F, shadowCard } from "../parity";
import EmailCard from "./EmailCard";
import { alarmAvailable, playAlarmPreview, stopAlarmPreview } from "../lib/alarm";
import type { AccountEmailApi } from "../lib/accountEmail";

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
  onLogout?: () => void;
  emailApi?: AccountEmailApi;
};

/** حسابي — بسيط: بياناتي، ودراستي/الإعدادات/المساعدة كل واحدة بتفتح وتقفل. */
export default function AccountView(props: Props) {
  const { data } = props;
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

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <View style={{ alignItems: "center", marginTop: 8, paddingHorizontal: 10 }}>
        <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontFamily: F.xbold, fontSize: 34, color: T.onBrick }}>{data.initial || "ط"}</Text>
        </View>
        <Text numberOfLines={1} style={{ fontFamily: F.xbold, fontSize: 21, lineHeight: 32, color: T.onBg, marginTop: 10 }}>{data.name || "طالب"}</Text>
        <Text numberOfLines={2} style={{ fontFamily: F.body, fontSize: 12, lineHeight: 20, color: T.onBg, opacity: 0.7, marginTop: 2, textAlign: "center" }}>
          {[data.grade, data.track].filter(Boolean).join(" · ") || "بياناتك الدراسية"}
        </Text>
      </View>

      <View style={[{ marginTop: 16, borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingHorizontal: 16, paddingVertical: 14 }, shadowCard]}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.ink }}>صوت المنبه</Text>
            <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.inkSoft, marginTop: 3 }}>اسمع نغمة المنبه الحقيقية قبل ما تفعّلها</Text>
          </View>
          <Pressable onPress={testSound} style={{ backgroundColor: playing ? T.tealDeep : T.brick, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9, flexDirection: "row-reverse", alignItems: "center", gap: 6 }}>
            <Feather name={playing ? "square" : "volume-2"} size={15} color={T.onBrick} />
            <Text style={{ fontFamily: F.xbold, fontSize: 12.5, color: T.onBrick }}>{playing ? "وقّف" : "اسمع الصوت"}</Text>
          </Pressable>
        </View>
        {!alarmAvailable() && (
          <Text style={{ fontFamily: F.body, fontSize: 11, color: T.inkSoft, marginTop: 8 }}>الصوت بيشتغل في نسخة الأندرويد بس.</Text>
        )}
      </View>

      <Section title="دراستي" id="study" open={open} onToggle={setOpen}>
        <Row label="بياناتي الدراسية" value={[data.grade, data.track].filter(Boolean).join(" · ")} onPress={props.onStudyData} />
        <Row label="اللي نزّلته" value={data.downloads.length ? `${data.downloads.length} ملف` : "مفيش"} onPress={props.onOpenLibrary} />
        <Row label="اسمي" value={data.name} onPress={() => props.onRename?.(data.name)} />
      </Section>

      <EmailCard api={props.emailApi} />

      <Section title="الإعدادات" id="settings" open={open} onToggle={setOpen}>
        <Row label="الإشعارات" value="مفعّلة" onPress={props.onEnableNotifications} />
        <Row label="التذكير بالذكر" value="مفعّل" onPress={props.onDhikr} />
        <Row label="لغة الدراسة" value={data.lang || "عربي"} onPress={props.onChangeLang} />
      </Section>

      <Section title="المساعدة" id="help" open={open} onToggle={setOpen}>
        <Row label="تواصل معانا" onPress={props.onSupport} />
      </Section>

      <Pressable
        onPress={() => props.onWhatsApp?.(data.phone)}
        style={[{ marginTop: 16, borderRadius: 18, backgroundColor: "#25D366", paddingHorizontal: 16, paddingVertical: 14, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", gap: 12 }, shadowCard]}
      >
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, flexShrink: 1 }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.22)", alignItems: "center", justifyContent: "center" }}>
            <Feather name="message-circle" size={18} color="#fff" />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ fontFamily: F.xbold, fontSize: 14, color: "#fff" }}>دعم على واتساب</Text>
            <Text style={{ fontFamily: F.body, fontSize: 11.5, color: "rgba(255,255,255,0.9)", marginTop: 2 }}>كلمنا على واتساب على طول</Text>
          </View>
        </View>
        <Feather name="chevron-left" size={16} color="#fff" />
      </Pressable>

      <Pressable onPress={props.onLogout} style={{ marginTop: 18, borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingVertical: 14, alignItems: "center" }}>
        <Text style={{ fontFamily: F.xbold, fontSize: 14, color: T.red }}>تسجيل الخروج</Text>
      </Pressable>
    </ScrollView>
  );
}

function Section({ title, id, open, onToggle, children }: { title: string; id: string; open: string | null; onToggle: (v: string | null) => void; children: React.ReactNode }) {
  const on = open === id;
  return (
    <View style={{ marginTop: 16 }}>
      <Pressable
        onPress={() => onToggle(on ? null : id)}
        style={[{ borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingHorizontal: 16, paddingVertical: 14, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, shadowCard]}
      >
        <Text style={{ fontFamily: F.xbold, fontSize: 15, lineHeight: 24, color: T.ink }}>{title}</Text>
        <Feather name={on ? "chevron-up" : "chevron-down"} size={18} color={T.inkSoft} />
      </Pressable>
      {on && <View style={{ marginTop: 8, borderRadius: 18, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, paddingHorizontal: 16 }}>{children}</View>}
    </View>
  );
}

function Row({ label, value, onPress }: { label: string; value?: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, gap: 12, borderBottomWidth: 1, borderBottomColor: T.border }}>
      <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: T.ink, flexShrink: 0 }}>{label}</Text>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 6, flexShrink: 1 }}>
        {!!value && (
          <Text numberOfLines={1} ellipsizeMode="tail" style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, flexShrink: 1, textAlign: "right" }}>{value}</Text>
        )}
        <Feather name="chevron-left" size={15} color={T.inkSoft} />
      </View>
    </Pressable>
  );
}

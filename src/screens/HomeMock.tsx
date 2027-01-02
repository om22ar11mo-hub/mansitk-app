import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ic } from "../design/FeatherIcon";
import { ThemeSwitchBig } from "../chrome";
import { useTheme } from "../theme";

/**
 * الشاشة الرئيسية بشكل موكاب «منصتك»: هيدر فيه العنوان وسويتش الليل/النهار والحساب،
 * وكروت قابلة للفتح (المذاكرة / زادك)، وكل لون بيتحرك على نفس منحنى التحويل
 * (٧٠٠ms) فالكروت والشريط مابيقفزوش قبل الخلفية.
 */

const EASE = Easing.bezier(0.6, 0, 0.25, 1);

type Item = { label: string; onPress: () => void; icon: keyof typeof Ic extends never ? never : any };

function Accordion({
  title,
  items,
  open,
  onToggle,
  bg,
  ink,
  line,
}: {
  title: string;
  items: { label: string; onPress: () => void; icon: string }[];
  open: boolean;
  onToggle: () => void;
  bg: any;
  ink: any;
  line: any;
}) {
  const a = useRef(new Animated.Value(open ? 1 : 0)).current;
  const [h, setH] = useState(0);

  useEffect(() => {
    Animated.timing(a, { toValue: open ? 1 : 0, duration: 300, easing: EASE, useNativeDriver: false }).start();
  }, [open, a]);

  const rotate = a.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });

  return (
    <Animated.View style={{ backgroundColor: bg, borderRadius: 20, marginBottom: 12, overflow: "hidden" }}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => ({ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", padding: 16, transform: [{ scale: pressed ? 0.99 : 1 }] })}
      >
        <Text style={{ fontSize: 17, fontWeight: "800", color: "#2A2018", textAlign: "right" }}>{title}</Text>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ic name="chevron-down" size={18} color="#2A2018" />
        </Animated.View>
      </Pressable>
      <Animated.View style={{ height: a.interpolate({ inputRange: [0, 1], outputRange: [0, h] }), overflow: "hidden" }}>
        <View onLayout={(e) => setH(e.nativeEvent.layout.height)} style={{ paddingBottom: 6 }}>
          {items.map((it, i) => (
            <Pressable
              key={it.label}
              onPress={it.onPress}
              accessibilityRole="button"
              style={({ pressed }) => ({ flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 15, borderTopWidth: i === 0 ? 1 : 1, borderTopColor: "#2a20181f", opacity: pressed ? 0.7 : 1 })}
            >
              <Ic name={it.icon as any} size={16} color="#2A2018" style={{ opacity: 0.75 }} />
              <Text style={{ flex: 1, fontSize: 15, color: "#2A2018", textAlign: "right" }}>{it.label}</Text>
              <Ic name="chevron-left" size={15} color="#2A2018" style={{ opacity: 0.45 }} />
            </Pressable>
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export default function HomeMock({
  onOpenTimer,
  onOpenAlarm,
  onOpenNotes,
  onOpenHadith,
  onOpenAccount,
}: {
  onOpenTimer: () => void;
  onOpenAlarm: () => void;
  onOpenNotes: () => void;
  onOpenHadith: () => void;
  onOpenAccount: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { anim, prog, themeId } = useTheme();
  const [study, setStudy] = useState(true);
  const [extra, setExtra] = useState(false);

  const bg = anim("bg");
  // في الغامق النص الفاتح هو creamText، وفي الفاتح هو ink (زي بالِت منصتك)
  const ink = anim("creamText");
  const card = anim("card");

  // النص بيخف شوية في وسط التحويل عشان مايبقاش فاتح على فاتح
  const dip = prog.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.88, 1] });

  return (
    <Animated.View style={{ flex: 1, backgroundColor: bg }}>
      <Animated.View style={{ flex: 1, opacity: dip }}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 4, paddingHorizontal: 16, paddingTop: insets.top + 16, paddingBottom: 8 }}>
          <Animated.Text style={{ flex: 1, fontSize: 24, fontWeight: "800", color: ink, textAlign: "right" }}>الرئيسية</Animated.Text>
          <ThemeSwitchBig />
          <Pressable onPress={onOpenAccount} accessibilityLabel="حسابي" style={{ width: 44, height: 44, borderRadius: 999, alignItems: "center", justifyContent: "center" }}>
            <Animated.View>
              <Ic name="user" size={22} color={themeId !== "glowDay" ? "#F6ECDC" : "#2A2018"} />
            </Animated.View>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          <Accordion
            title="المذاكرة"
            open={study}
            onToggle={() => setStudy((v) => !v)}
            bg={card}
            ink={ink}
            line={anim("line")}
            items={[
              { label: "مؤقت المذاكرة", icon: "clock", onPress: onOpenTimer },
              { label: "منبه المسألة", icon: "bell", onPress: onOpenAlarm },
              { label: "ملاحظاتي", icon: "edit-3", onPress: onOpenNotes },
            ]}
          />
          <Accordion
            title="زادك"
            open={extra}
            onToggle={() => setExtra((v) => !v)}
            bg={card}
            ink={ink}
            line={anim("line")}
            items={[{ label: "أحاديث وآيات", icon: "book-open", onPress: onOpenHadith }]}
          />
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

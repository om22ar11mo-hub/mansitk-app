import React from "react";
import { Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F } from "../parity";
import { useTheme } from "../theme";
import { tok } from "./tokens";
import { ThemeSwitchPill } from "../chrome";
import { BatteryIcon, BookIcon, SignalIcon, WifiIcon } from "./Icons";

const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (s: string | number) => String(s).replace(/[0-9]/g, (d) => AR[Number(d)]);

/** الساعة الحقيقية بصيغة عربية-هندية — الشريط ملك التطبيق، مش شريط النظام. */
function useClock() {
  const [now, setNow] = React.useState(new Date());
  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);
  const h = now.getHours() % 12 || 12;
  return ar(`${h}:${String(now.getMinutes()).padStart(2, "0")}`);
}

/**
 * هيدر التطبيق زي الموكاب: شريط حالة مرسوم جوه التطبيق (ساعة يسار، شبكة وواي فاي
 * وبطارية يمين) وفوقه «منصتك» ومفتاح الليل/النهار.
 */
export function AppHead() {
  const insets = useSafeAreaInsets();
  const { themeId } = useTheme();
  const T = tok(themeId !== "glowDay");
  const clock = useClock();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: T.head, borderBottomWidth: 1, borderBottomColor: T.line }}>
      <View style={{ height: 27, flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <SignalIcon color={T.ink} />
          <WifiIcon color={T.ink} />
          <BatteryIcon color={T.ink} fill={T.brick} />
        </View>
        <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.ink, letterSpacing: -0.1 }}>{clock}</Text>
      </View>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingBottom: 2 }}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 7 }}>
          <BookIcon color={T.brick} />
          <Text style={{ fontFamily: F.xbold, fontSize: 22, lineHeight: 30, color: T.ink, letterSpacing: -0.4 }}>منصتك</Text>
        </View>
        <ThemeSwitchPill />
      </View>
    </View>
  );
}

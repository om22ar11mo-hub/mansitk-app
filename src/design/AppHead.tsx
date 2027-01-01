import React from "react";
import { Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { F } from "../parity";
import { useTheme } from "../theme";
import { tok } from "./tokens";
import { ThemeSwitchPill } from "../chrome";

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
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 1.6, height: 9 }}>
            {[3, 5, 7, 9].map((h, i) => (
              <View key={i} style={{ width: 1.6, height: h, borderRadius: 1, backgroundColor: T.ink }} />
            ))}
          </View>
          <Feather name="wifi" size={13} color={T.ink} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 1 }}>
            <View style={{ width: 17, height: 10, borderRadius: 2.5, borderWidth: 1.2, borderColor: T.ink, padding: 1.4 }}>
              <View style={{ flex: 1, borderRadius: 1, backgroundColor: T.brick }} />
            </View>
            <View style={{ width: 2, height: 4, borderRadius: 1, backgroundColor: T.ink }} />
          </View>
        </View>
        <Text style={{ fontFamily: F.bold, fontSize: 10.5, color: T.ink, letterSpacing: -0.1 }}>{clock}</Text>
      </View>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingBottom: 2 }}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 7 }}>
          <Feather name="book-open" size={19} color={T.brick} />
          <Text style={{ fontFamily: F.xbold, fontSize: 22, lineHeight: 30, color: T.ink, letterSpacing: -0.4 }}>منصتك</Text>
        </View>
        <ThemeSwitchPill />
      </View>
    </View>
  );
}

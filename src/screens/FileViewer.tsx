import React, { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { Ic } from "../design/FeatherIcon";
import { tok } from "../design/tokens";
import { useTheme } from "../theme";

/**
 * روابط الملفات في المنصة على Google Drive، ولينك الدرايف العادي بيفتح
 * في تاب جديد برّه التطبيق. الصيغة دي (/preview) بتترسم جوه الصفحة،
 * فبتفتح في WebView جوه التطبيق والطالب مش بيطلع برّه.
 */
export function inAppUrl(url: string): string {
  const a = /drive\.google\.com\/file\/d\/([^/?#]+)/.exec(url);
  if (a) return `https://drive.google.com/file/d/${a[1]}/preview`;
  const b = /drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([^&#]+)/.exec(url);
  if (b) return `https://drive.google.com/file/d/${b[1]}/preview`;
  return url;
}

/** عارض الملف: WebView جوه التطبيق، ومفيش أي زرار بيطلّع الطالب على المتصفح. */
export default function FileViewer({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const { themeId } = useTheme();
  const T = tok(themeId !== "glowDay");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  // لو الصفحة بطّلت تحمّل (أو الـWebView ما بلّغش)، بنشيل شاشة الانتظار
  // عشان الطالب يشوف الملف بدل ما يفضل قاعد على «بيفتح…».
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(t);
  }, [loading, tries]);

  return (
    <View style={{ flex: 1, backgroundColor: T.paper }}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: T.line }}>
        <Pressable onPress={onClose} accessibilityLabel="رجوع" style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: T.lineStrong, alignItems: "center", justifyContent: "center" }}>
          <Ic name="arrow-right" size={16} color={T.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: "900", color: T.ink, textAlign: "right" }}>{title}</Text>
          <Text style={{ fontSize: 9.5, fontWeight: "700", color: T.muted, textAlign: "right" }}>بيفتح جوه التطبيق</Text>
        </View>
      </View>

      <View style={{ flex: 1, backgroundColor: T.paper3 }}>
        {failed ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 8, padding: 24 }}>
            <Ic name="file-text" size={26} color={T.brick} />
            <Text style={{ fontSize: 13, fontWeight: "900", color: T.ink, textAlign: "center" }}>الملف مش راضي يفتح</Text>
            <Text style={{ fontSize: 11.5, fontWeight: "600", color: T.muted, textAlign: "center", lineHeight: 19 }}>
              اتأكد إن فيه نت، وجرّب تاني. الملف بيفتح هنا جوه التطبيق.
            </Text>
            <Pressable
              onPress={() => {
                setFailed(false);
                setLoading(true);
                setTries((n) => n + 1);
              }}
              style={{ marginTop: 6, paddingHorizontal: 18, height: 38, borderRadius: 19, backgroundColor: T.brick, alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 11.5, fontWeight: "900", color: T.coverInk }}>جرّب تاني</Text>
            </Pressable>
          </View>
        ) : (
          <WebView
            key={tries}
            source={{ uri: inAppUrl(url) }}
            style={{ flex: 1 }}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
            allowFileAccess
            domStorageEnabled
            javaScriptEnabled
          />
        )}
        {loading && !failed ? (
          <View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center", backgroundColor: T.paper3 }}>
            <Text style={{ fontSize: 11.5, fontWeight: "700", color: T.muted }}>بيفتح…</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

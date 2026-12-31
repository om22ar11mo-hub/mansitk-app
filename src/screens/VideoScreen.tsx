import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Linking, Pressable, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { T, F } from "../parity";
import { setFullscreen } from "../ui/fullscreen";

/**
 * مشغّل الفيديو جوه التطبيق.
 * - يوتيوب: iframe جوّه صفحة بنفس أصل المنصة (baseUrl + origin) — الطريقة اللي
 *   يوتيوب بيسمح بيها بالـembed، بدل ما نفتح رابط الـembed مباشرة بهيدر Referer.
 * - أي ملف mp4/HLS: <video> جوه نفس الـWebView.
 * - لو الصفحة ماوصلتش في ١٢ ثانية، بنطلع من السبينر ونعرض زرار «افتح على يوتيوب»
 *   بدل شاشة سودا معلّقة.
 */

const ORIGIN = "https://www.mansitk.workers.dev";

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

function fileHtml(src: string, poster?: string | null): string {
  const safe = String(src).replace(/"/g, "&quot;");
  return `<!doctype html><html dir="rtl"><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>html,body{margin:0;height:100%;background:#0d0d0d;}video{width:100%;height:100%;background:#000;}</style>
</head><body>
<video src="${safe}" controls autoplay playsinline preload="metadata" onerror="window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('error')"${poster ? ` poster="${String(poster).replace(/"/g, "&quot;")}"` : ""}></video>
</body></html>`;
}

function youtubeHtml(id: string): string {
  return `<!doctype html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{width:100%;height:100%;border:0;display:block}</style>
</head><body>
<iframe
  src="https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1&origin=${ORIGIN}"
  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
  allowfullscreen></iframe>
</body></html>`;
}

export default function VideoScreen({
  url,
  title,
  poster,
  onClose,
}: {
  url: string;
  title?: string | null;
  poster?: string | null;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  useEffect(() => {
    setFullscreen(true);
    return () => setFullscreen(false);
  }, []);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const yt = useMemo(() => youtubeId(url), [url]);

  // مهلة: لو الصفحة ماوصلتش، مفيش سبينر أبدي
  useEffect(() => {
    setLoading(true);
    setFailed(false);
    const t = setTimeout(() => {
      setLoading((stillLoading) => {
        if (stillLoading) setFailed(true);
        return false;
      });
    }, 12000);
    return () => clearTimeout(t);
  }, [attempt, url]);

  const source = yt
    ? { html: youtubeHtml(yt), baseUrl: ORIGIN }
    : { html: fileHtml(url, poster), baseUrl: ORIGIN };

  const open = () => {
    void Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: T.cream }}>
      <View style={{ backgroundColor: T.teal, paddingTop: insets.top + 12, paddingBottom: 12, paddingHorizontal: 16, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
        <Pressable onPress={onClose} hitSlop={10} style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" }}>
          <Feather name="x" size={18} color={T.onBrick} />
        </Pressable>
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.xbold, fontSize: 14.5, lineHeight: 22, color: T.onBrick, textAlign: "right" }}>
          {title || "الفيديو"}
        </Text>
      </View>

      <View style={{ flex: 1, backgroundColor: "#000" }}>
        {failed ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 }}>
            <Feather name="alert-circle" size={26} color={T.onBrick} />
            <Text style={{ fontFamily: F.bold, fontSize: 13.5, lineHeight: 22, color: T.onBrick, textAlign: "center" }}>
              الفيديو مش راضي يفتح جوه التطبيق
            </Text>
            <Pressable onPress={() => { setAttempt((a) => a + 1); }} style={{ borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,246,234,0.5)", paddingHorizontal: 18, paddingVertical: 10 }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 13, color: T.onBrick }}>جرّب تاني</Text>
            </Pressable>
            <Pressable onPress={open} style={{ borderRadius: 12, backgroundColor: T.brick, paddingHorizontal: 18, paddingVertical: 11 }}>
              <Text style={{ fontFamily: F.xbold, fontSize: 13.5, color: T.onBrick }}>افتح على يوتيوب</Text>
            </Pressable>
          </View>
        ) : (
          <WebView
            key={attempt}
            source={source as any}
            style={{ flex: 1, backgroundColor: "#000" }}
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="always"
            setSupportMultipleWindows={false}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
            onHttpError={() => {
              setLoading(false);
              setFailed(true);
            }}
            onMessage={(e: any) => {
              if (String(e?.nativeEvent?.data ?? "").indexOf("error") === 0) {
                setLoading(false);
                setFailed(true);
              }
            }}
          />
        )}
        {loading && !failed && (
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={T.onBrick} size="large" />
          </View>
        )}
      </View>

      {/* مخرج دايمًا موجود: لو يوتيوب رفض التشغيل، الزرار ده تحت إيده على طول */}
      {!failed && (
        <Pressable onPress={open} style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, paddingBottom: 12 + insets.bottom, backgroundColor: T.cream, borderTopWidth: 1, borderTopColor: T.border }}>
          <Feather name="external-link" size={14} color={T.brick} />
          <Text style={{ fontFamily: F.bold, fontSize: 12.5, color: T.brick }}>الفيديو مش شغال؟ افتحه على يوتيوب</Text>
        </Pressable>
      )}
    </View>
  );
}

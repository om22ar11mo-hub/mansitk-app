import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { Feather } from "@expo/vector-icons";
import { T, F } from "../parity";
import { setFullscreen } from "../ui/fullscreen";

/**
 * مشغّل الفيديو جوه التطبيق.
 * - روابط يوتيوب بتتفتح بمشغّل يوتيوب المدمج (embed) جوه WebView، مش في تطبيق تاني.
 * - أي ملف mp4/HLS بيتشغّل بـ<video> جوه نفس الـWebView.
 * الطالب مش بيسيب التطبيق في الحالتين.
 */

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

function htmlFor(src: string, poster?: string | null): string {
  const safe = src.replace(/"/g, "&quot;");
  const p = poster ? `<video ... poster="${poster.replace(/"/g, "&quot;")}">` : "";
  return `<!doctype html><html dir="rtl"><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
  html,body{margin:0;height:100%;background:#0d0d0d;}
  .wrap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;}
  video{width:100%;height:100%;background:#000;}
</style></head>
<body><div class="wrap">
<video src="${safe}" controls autoplay playsinline preload="metadata"${poster ? ` poster="${String(poster).replace(/"/g, "&quot;")}"` : ""}></video>
</div></body></html>`;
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
  useEffect(() => {
    setFullscreen(true);
    return () => setFullscreen(false);
  }, []);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const yt = useMemo(() => youtubeId(url), [url]);

  const source = yt
    ? {
        uri: `https://www.youtube.com/embed/${yt}?autoplay=1&playsinline=1&rel=0&modestbranding=1`,
        headers: { Referer: "https://www.mansitk.workers.dev/" },
      }
    : { html: htmlFor(url, poster), baseUrl: "https://www.mansitk.workers.dev" };

  return (
    <View style={{ flex: 1, backgroundColor: T.cream }}>
      <View style={{ backgroundColor: T.teal, paddingTop: 14, paddingBottom: 12, paddingHorizontal: 16, flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
        <Pressable onPress={onClose} hitSlop={10} style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" }}>
          <Feather name="x" size={18} color={T.onBrick} />
        </Pressable>
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.xbold, fontSize: 14.5, color: T.onBrick, textAlign: "right" }}>
          {title || "الفيديو"}
        </Text>
      </View>

      <View style={{ flex: 1, backgroundColor: "#000" }}>
        {failed ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 10, padding: 24 }}>
            <Feather name="alert-circle" size={24} color={T.onBrick} />
            <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: T.onBrick, textAlign: "center" }}>
              الفيديو مش راضي يفتح جوه التطبيق
            </Text>
          </View>
        ) : (
          <WebView
            source={source as any}
            style={{ flex: 1, backgroundColor: "#000" }}
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled
            domStorageEnabled
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
          />
        )}
        {loading && !failed && (
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={T.onBrick} size="large" />
          </View>
        )}
      </View>
    </View>
  );
}

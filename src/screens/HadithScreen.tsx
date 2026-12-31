import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { F, T, shadowCard } from "../parity";
import { getReligion, Religion } from "../lib/prefs";
import quran from "../data/quran.json";
import hadith from "../data/hadith.json";

type Hadith = { collection?: string; number?: string | number; text: string; source?: string };

/** أحاديث وآيات — الآيات بتختفي للطالب المسيحي. */
export default function HadithScreen() {
  const [tab, setTab] = useState<"hadith" | "ayat">("ayat");
  const [religion, setReligion] = useState<Religion>("muslim");

  useEffect(() => {
    void getReligion().then((r) => {
      setReligion(r);
      if (r === "christian") setTab("hadith");
    });
  }, []);

  const ayat = (quran as any).ayahs as { n: number; text: string }[];
  const ahadith = hadith as Hadith[];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontFamily: F.xbold, fontSize: 24, lineHeight: 36, color: T.onBg, textAlign: "right" }}>أحاديث وآيات</Text>

      <View style={{ flexDirection: "row-reverse", gap: 8, marginTop: 14 }}>
        <Tab label="أحاديث" on={tab === "hadith"} onPress={() => setTab("hadith")} />
        {religion !== "christian" && <Tab label="آيات" on={tab === "ayat"} onPress={() => setTab("ayat")} />}
      </View>

      {tab === "ayat" ? (
        <View style={{ marginTop: 14, gap: 10 }}>
          <Text style={{ fontFamily: F.body, fontSize: 11.5, color: T.onBg, opacity: 0.7, textAlign: "right" }}>سورة {(quran as any).surah}</Text>
          {ayat.map((a) => (
            <View key={a.n} style={[{ borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 16 }, shadowCard]}>
              <Text style={{ fontFamily: F.body, fontSize: 20, lineHeight: 38, color: T.ink, textAlign: "right" }}>{a.text}</Text>
              <Text style={{ fontFamily: F.bold, fontSize: 11, color: T.inkSoft, textAlign: "left", marginTop: 8 }}>{(quran as any).surah} · {a.n}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={{ marginTop: 14, gap: 10 }}>
          {ahadith.length === 0 && (
            <View style={{ borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 18 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 13.5, color: T.ink, textAlign: "right" }}>مفيش أحاديث محمّلة على الجهاز</Text>
              <Text style={{ fontFamily: F.body, fontSize: 12, color: T.inkSoft, textAlign: "right", marginTop: 4 }}>
                بنجهّز المجموعة من مصدر موثّق قبل ما ننزّلها.
              </Text>
            </View>
          )}
          {ahadith.map((h, i) => (
            <View key={i} style={[{ borderRadius: 20, borderWidth: 1, borderColor: T.border, backgroundColor: T.card, padding: 16 }, shadowCard]}>
              <Text style={{ fontFamily: F.body, fontSize: 17, lineHeight: 32, color: T.ink, textAlign: "right" }}>{h.text}</Text>
              {!!h.collection && (
                <Text style={{ fontFamily: F.bold, fontSize: 11, lineHeight: 18, color: T.inkSoft, textAlign: "left", marginTop: 8 }}>
                  {h.collection} {h.number ? `· ${h.number}` : ""}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function Tab({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 999,
        paddingHorizontal: 18,
        paddingVertical: 8,
        backgroundColor: on ? T.brick : T.card,
        borderWidth: 1,
        borderColor: on ? T.brick : T.border,
      }}
    >
      <Text style={{ fontFamily: F.xbold, fontSize: 12.5, color: on ? T.onBrick : T.ink }}>{label}</Text>
    </Pressable>
  );
}

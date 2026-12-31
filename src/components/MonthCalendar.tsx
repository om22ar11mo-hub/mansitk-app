import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PaletteAlias, radius, useTheme } from "../theme";

const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];
const WEEK = ["س", "ح", "ن", "ث", "ر", "خ", "ج"]; // السبت → الجمعة

export default function MonthCalendar({
  value,
  onChange,
}: {
  value: Date | null;
  onChange: (d: Date) => void;
}) {
  const { C } = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  const [cursor, setCursor] = useState(() => value ?? new Date());

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  // getDay(): الأحد = 0، والترتيب هنا بيبدأ بالسبت
  const offset = (firstDay.getDay() + 1) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const isSelected = (day: number) =>
    !!value && value.getFullYear() === year && value.getMonth() === month && value.getDate() === day;

  const shift = (delta: number) => setCursor(new Date(year, month + delta, 1));

  return (
    <View style={s.wrap}>
      <View style={s.head}>
        <Pressable onPress={() => shift(-1)} hitSlop={10}><Text style={s.arrow}>‹</Text></Pressable>
        <Text style={s.month}>{MONTHS[month]} {year}</Text>
        <Pressable onPress={() => shift(1)} hitSlop={10}><Text style={s.arrow}>›</Text></Pressable>
      </View>

      <View style={s.weekRow}>
        {WEEK.map((w, i) => <Text key={i} style={s.weekDay}>{w}</Text>)}
      </View>

      <View style={s.grid}>
        {cells.map((day, i) => (
          <View key={i} style={s.cell}>
            {day ? (
              <Pressable
                onPress={() => onChange(new Date(year, month, day))}
                style={[s.day, isSelected(day) && s.dayOn]}
              >
                <Text style={[s.dayText, isSelected(day) && s.dayTextOn]}>{day}</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (C: PaletteAlias) => StyleSheet.create({
  wrap: { backgroundColor: C.surface, borderRadius: radius.card, borderWidth: 1.5, borderColor: C.line, padding: 12 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 6, marginBottom: 8 },
  arrow: { color: C.accent, fontSize: 22, fontWeight: "800", paddingHorizontal: 10 },
  month: { color: C.ink, fontWeight: "800", writingDirection: "rtl" },
  weekRow: { flexDirection: "row-reverse", marginBottom: 4 },
  weekDay: { flex: 1, textAlign: "center", color: C.muted, fontSize: 11, fontWeight: "700" },
  grid: { flexDirection: "row-reverse", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, alignItems: "center", paddingVertical: 3 },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  dayOn: { backgroundColor: C.accent },
  dayText: { color: C.ink, fontSize: 13 },
  dayTextOn: { color: C.onAccent, fontWeight: "800" },
});

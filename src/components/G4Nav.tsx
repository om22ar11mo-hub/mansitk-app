import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, TabKey } from "../chrome";

export type { TabKey };

/** الشريط السفلي (.g4-bottomnav) + مساحة الأمان تحت. */
export default function G4Nav({ active, onChange, onLongPressHome }: { active?: TabKey | null; onChange: (t: TabKey) => void; onLongPressHome?: () => void }) {
  const insets = useSafeAreaInsets();
  return <BottomNav active={active} onChange={onChange} bottomInset={insets.bottom} onLongPressHome={onLongPressHome} />;
}

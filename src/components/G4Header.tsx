import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "../chrome";

type Props = {
  unread?: number;
  onAvatar?: () => void;
  onInstall?: () => void;
  onBell?: () => void;
  onInfo?: () => void;
};

/** الهيدر بتاع المنصة (.g4-appheader) + مساحة الأمان فوق. */
export default function G4Header(props: Props) {
  const insets = useSafeAreaInsets();
  return <AppHeader {...props} topInset={insets.top} />;
}

import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

// أيقونات خطية بسيطة مرسومة بإيد الكود — نفس أسلوب اللوجو، مش أيقونات جاهزة.
export type TabIconName = "home" | "library" | "assistant" | "timer" | "user";

export default function TabIcon({ name, color, size = 22 }: { name: TabIconName; color: string; size?: number }) {
  const common = { stroke: color, strokeWidth: 1.9, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "home" && (
        <>
          <Path d="M4 11.2 L12 4.6 L20 11.2" {...common} />
          <Path d="M6.2 10.4 V19.2 H17.8 V10.4" {...common} />
          <Path d="M10.2 19.2 V14.4 H13.8 V19.2" {...common} />
        </>
      )}
      {name === "library" && (
        <>
          <Path d="M4 5.2 C6.6 4.4 9.4 4.6 11.4 5.8 V19 C9.4 17.8 6.6 17.6 4 18.4 Z" {...common} />
          <Path d="M20 5.2 C17.4 4.4 14.6 4.6 12.6 5.8 V19 C14.6 17.8 17.4 17.6 20 18.4 Z" {...common} />
        </>
      )}
      {name === "assistant" && (
        <>
          <Path d="M12 4.4 L13.7 9.5 L18.8 11.2 L13.7 12.9 L12 18 L10.3 12.9 L5.2 11.2 L10.3 9.5 Z" {...common} />
          <Path d="M18.4 16.6 L19.1 18.5 L21 19.2 L19.1 19.9 L18.4 21.8 L17.7 19.9 L15.8 19.2 L17.7 18.5 Z" {...common} />
        </>
      )}
      {name === "timer" && (
        <>
          <Circle cx={12} cy={13.4} r={6.6} {...common} />
          <Path d="M12 10.2 V13.6 L14.4 15.2" {...common} />
          <Path d="M9.6 3.4 H14.4" {...common} />
          <Path d="M12 3.4 V6.8" {...common} />
        </>
      )}
      {name === "user" && (
        <>
          <Circle cx={12} cy={8.6} r={3.4} {...common} />
          <Path d="M5.4 19.6 C6.2 16.3 8.8 14.6 12 14.6 C15.2 14.6 17.8 16.3 18.6 19.6" {...common} />
        </>
      )}
    </Svg>
  );
}

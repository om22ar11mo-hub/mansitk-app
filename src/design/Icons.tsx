import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

/**
 * أيقونات الهيدر مرسومة بمسارات SVG زي الموكاب بالحرف — مش خط أيقونات،
 * عشان تطلع بنفس الشكل على كل جهاز ومش تعتمد على تحميل فونت.
 */
export function WifiIcon({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size * 0.79} viewBox="0 0 14 11">
      <Path d="M1 4.2a9 9 0 0 1 12 0M3.4 6.6a5.6 5.6 0 0 1 7.2 0" stroke={color} strokeWidth={1.1} fill="none" />
      <Circle cx={7} cy={9.3} r={0.9} fill={color} />
    </Svg>
  );
}

export function BatteryIcon({ color, fill, size = 21 }: { color: string; fill: string; size?: number }) {
  return (
    <Svg width={size} height={size * 0.52} viewBox="0 0 21 11">
      <Rect x={0.6} y={0.6} width={16.6} height={9.8} rx={2.5} stroke={color} strokeWidth={1.2} fill="none" />
      <Rect x={2.4} y={2.4} width={11} height={6.2} rx={1.1} fill={fill} />
      <Rect x={16.9} y={3.6} width={2.8} height={3.8} rx={1.3} fill={color} />
    </Svg>
  );
}

export function SignalIcon({ color, size = 15 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size * 0.73} viewBox="0 0 15 11">
      <Path d="M1 8.2v1.6M4.3 6.2v3.6M7.6 4v5.8M10.9 2v7.8" stroke={color} strokeWidth={1.1} fill="none" />
    </Svg>
  );
}

export function BookIcon({ color, size = 19 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 6.4C10.4 5.1 8.1 4.6 4.6 4.9v12.9c3.5-.3 5.8.2 7.4 1.5 1.6-1.3 3.9-1.8 7.4-1.5V4.9C15.9 4.6 13.6 5.1 12 6.4z" stroke={color} strokeWidth={1.7} fill="none" />
      <Path d="M12 6.4v12.9" stroke={color} strokeWidth={1.7} fill="none" />
    </Svg>
  );
}

export function SunIcon({ color, size = 12 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={4.2} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" stroke={color} strokeWidth={2.2} fill="none" />
    </Svg>
  );
}

export function MoonIcon({ color, size = 12 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4z" stroke={color} strokeWidth={2.2} fill="none" />
    </Svg>
  );
}

/** أيقونات صف «أدوات المذاكرة» — مسارات SVG، مش خط أيقونات. */
const stroke = (color: string) => ({ stroke: color, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

export function SparkIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6L5.7 9.8l4.6-1.7z" {...stroke(color)} />
      <Path d="M18.4 15.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" {...stroke(color)} />
    </Svg>
  );
}

export function CheckSquareIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M20 12.2V19a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 19V5.8A1.8 1.8 0 0 1 5.8 4h9.4" {...stroke(color)} />
      <Path d="M8.6 11.6l3 3 8-8.2" {...stroke(color)} />
    </Svg>
  );
}

export function ClockIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={8.4} {...stroke(color)} />
      <Path d="M12 7.6V12l3.2 2" {...stroke(color)} />
    </Svg>
  );
}

export function FileTextIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M13.6 3.6H7a1.8 1.8 0 0 0-1.8 1.8v13.2A1.8 1.8 0 0 0 7 20.4h10a1.8 1.8 0 0 0 1.8-1.8V8.6z" {...stroke(color)} />
      <Path d="M13.6 3.6v5h5M8.8 12.6h6.4M8.8 16.2h4.6" {...stroke(color)} />
    </Svg>
  );
}

export function ChatIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M20.4 12.6a7.6 7.6 0 0 1-8.2 7.6l-4.6 1.4 1.2-3.6a7.6 7.6 0 1 1 11.6-5.4z" {...stroke(color)} />
    </Svg>
  );
}

export function ChevronLeftIcon({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M15 4.5L7.5 12l7.5 7.5" {...stroke(color)} />
    </Svg>
  );
}

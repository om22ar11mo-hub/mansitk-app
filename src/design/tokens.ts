/**
 * ألوان التصميم المعتمد — منقولة حرفيًا من متغيّرات الـCSS في موكاب الرئيسية.
 * كل حاجة في الشاشات الجديدة بتقرا من هنا، مفيش لون مكتوب في مكان تاني.
 */
export type Tok = {
  paper: string; paper2: string; paper3: string; paper4: string;
  ink: string; ink2: string; muted: string;
  brick: string; brick2: string; brickD: string;
  line: string; lineStrong: string; track: string;
  ok: string; bad: string; okBg: string; badBg: string;
  cover: string; coverInk: string;
  bar: string; barInk: string; head: string;
  pageGrad: [string, string, string];
};

export const LIGHT: Tok = {
  paper: "#E9DCBE", paper2: "#DDCDA9", paper3: "#FCF7EC", paper4: "#F3E8D2",
  ink: "#0D2F2A", ink2: "#1D453D", muted: "#465A51",
  brick: "#9C3A22", brick2: "#B54C31", brickD: "#7E2D19",
  line: "rgba(13,47,42,.22)", lineStrong: "rgba(13,47,42,.45)", track: "rgba(13,47,42,.16)",
  ok: "#1E6B47", bad: "#B02A17", okBg: "rgba(30,107,71,.10)", badBg: "rgba(176,42,23,.10)",
  cover: "#0D2F2A", coverInk: "#FCF7EC",
  bar: "#FFF9EF", barInk: "#123B36", head: "#E5D6B4",
  pageGrad: ["#EFE3C9", "#E9DCBE", "#E3D4B2"],
};

export const DARK: Tok = {
  paper: "#0B2220", paper2: "#12302B", paper3: "#0F2A26", paper4: "#0F2A26",
  ink: "#F2E9D8", ink2: "#CFC3AE", muted: "#8CA098",
  brick: "#D2704E", brick2: "#E08A6A", brickD: "#D2704E",
  line: "rgba(242,233,216,.15)", lineStrong: "rgba(242,233,216,.28)", track: "rgba(242,233,216,.15)",
  ok: "#63C79A", bad: "#F0795F", okBg: "rgba(99,199,154,.12)", badBg: "rgba(240,121,95,.14)",
  cover: "#1B4A42", coverInk: "#F4EBDB",
  bar: "#123C38", barInk: "#F1E7D3", head: "#071D1B",
  pageGrad: ["#0B2220", "#0B2220", "#0B2220"],
};

export const tok = (dark: boolean): Tok => (dark ? DARK : LIGHT);

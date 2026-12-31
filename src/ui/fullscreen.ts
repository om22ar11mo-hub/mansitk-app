import { useEffect, useState } from "react";

/** شاشات كاملة (فيديو، قارئ، جلسة تركيز): الشريط السفلي والهيدر بيختفوا. */
let flag = false;
const subs = new Set<(v: boolean) => void>();

export function setFullscreen(v: boolean) {
  flag = v;
  subs.forEach((f) => f(v));
}

export function useFullscreen() {
  const [v, setV] = useState(flag);
  useEffect(() => {
    const f = (x: boolean) => setV(x);
    subs.add(f);
    setV(flag);
    return () => {
      subs.delete(f);
    };
  }, []);
  return v;
}

import localFont from "next/font/local";

const nanumPen = localFont({
  src: "../fonts/NanumPenScript-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const nanumBrush = localFont({
  src: "../fonts/NanumBrushScript-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const gaegu = localFont({
  src: "../fonts/Gaegu-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const hiMelody = localFont({
  src: "../fonts/HiMelody-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const yeonSung = localFont({
  src: "../fonts/YeonSung-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const gamjaFlower = localFont({
  src: "../fonts/GamjaFlower-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const eastSeaDokdo = localFont({
  src: "../fonts/EastSeaDokdo-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const singleDay = localFont({
  src: "../fonts/SingleDay-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const notoSansMedium = localFont({
  src: "../fonts/NotoSansKR-Medium.woff2",
  weight: "500",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const notoSansExtraLight = localFont({
  src: "../fonts/NotoSansKR-ExtraLight.woff2",
  weight: "200",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});
const blackHanSans = localFont({
  src: "../fonts/BlackHanSans-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false
});

export const signatureFontFaces = {
  pen: nanumPen,
  brush: nanumBrush,
  gaegu,
  melody: hiMelody,
  yeon: yeonSung,
  gamja: gamjaFlower,
  dokdo: eastSeaDokdo,
  single: singleDay
} as const;

export const stampFontFaces = {
  gothic: notoSansMedium,
  heavy: blackHanSans,
  script: gaegu,
  seal: notoSansExtraLight
} as const;

export const stampFontWeights = {
  gothic: 500,
  heavy: 400,
  script: 400,
  seal: 200
} as const;

export function stampFallbackFamily(font: keyof typeof stampFontFaces) {
  if (font === "script") return nanumPen.style.fontFamily;
  if (font === "gothic") return blackHanSans.style.fontFamily;
  return notoSansMedium.style.fontFamily;
}

export const signatureFallback = nanumPen;

export const fontsToLoad = [
  { font: nanumPen, weight: 400 },
  { font: nanumBrush, weight: 400 },
  { font: gaegu, weight: 400 },
  { font: hiMelody, weight: 400 },
  { font: yeonSung, weight: 400 },
  { font: gamjaFlower, weight: 400 },
  { font: eastSeaDokdo, weight: 400 },
  { font: singleDay, weight: 400 },
  { font: notoSansMedium, weight: 500 },
  { font: notoSansExtraLight, weight: 200 },
  { font: blackHanSans, weight: 400 }
] as const;

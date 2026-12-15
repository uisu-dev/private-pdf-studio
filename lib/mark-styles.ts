export const signatureColors = [
  { id: "black", label: "검정", value: "#191f28" },
  { id: "blue", label: "파랑", value: "#1d4ed8" },
  { id: "navy", label: "남색", value: "#0b1f44" }
] as const;

export const signatureStyles = [
  { id: "pen", label: "펜 기본", fontId: "pen", slant: 0, flourish: false },
  { id: "pen-slant", label: "펜 기울임", fontId: "pen", slant: 0.32, flourish: false },
  { id: "pen-line", label: "펜 밑줄", fontId: "pen", slant: 0.12, flourish: true },
  { id: "brush", label: "붓글씨", fontId: "brush", slant: 0, flourish: false },
  { id: "brush-slant", label: "붓 기울임", fontId: "brush", slant: 0.34, flourish: true },
  { id: "gaegu", label: "개구", fontId: "gaegu", slant: 0.08, flourish: false },
  { id: "melody", label: "하이멜로디", fontId: "melody", slant: 0.18, flourish: false },
  { id: "yeon", label: "연성", fontId: "yeon", slant: 0, flourish: true },
  { id: "gamja", label: "감자꽃", fontId: "gamja", slant: 0.22, flourish: false },
  { id: "dokdo", label: "동해독도", fontId: "dokdo", slant: 0, flourish: false },
  { id: "single", label: "싱글데이", fontId: "single", slant: 0.16, flourish: false },
  { id: "single-line", label: "싱글데이 밑줄", fontId: "single", slant: 0.2, flourish: true }
] as const;

export const stampColors = [
  { id: "cinnabar", label: "빨강", value: "#ff0000" },
  { id: "deep", label: "진홍", value: "#c8102e" },
  { id: "scarlet", label: "주홍", value: "#e10600" },
  { id: "dark", label: "적갈", value: "#7f1d1d" }
] as const;

export const stampFontIds = ["gothic", "heavy", "script", "seal"] as const;
export type StampFontId = (typeof stampFontIds)[number];

const stampFontLabels = {
  gothic: "고딕",
  heavy: "굵게",
  script: "손글씨",
  seal: "전서"
} as const;

/**
 * Rows are shapes, columns are the four lettering styles, matching the
 * reference sheet: vertical oval, circle, then square.
 */
export const stampStyles = [
  { shape: "ellipse", layout: "vertical", aspect: 0.68, shapeLabel: "세로타원" },
  { shape: "circle", layout: "grid", aspect: 1, shapeLabel: "원형" },
  { shape: "square", layout: "grid", aspect: 1, shapeLabel: "사각형" }
] as const;

export const stampPresets = stampStyles.flatMap((shape) =>
  stampFontIds.map((font) => ({
    id: `${shape.shape}-${font}`,
    label: `${shape.shapeLabel} · ${stampFontLabels[font]}`,
    shape: shape.shape,
    layout: shape.layout,
    font,
    fit: font === "seal" ? ("seal" as const) : ("standard" as const),
    aspect: shape.aspect
  }))
);

export type StampPreset = (typeof stampPresets)[number];

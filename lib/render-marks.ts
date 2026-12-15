import { layoutSealGlyphs, type SealLayout } from "./seal-layout";

export type Raster = {
  dataUrl: string;
  pngBytes: Uint8Array;
  width: number;
  height: number;
};

export type StampShape = "circle" | "square" | "ellipse";
export type StampFit = "standard" | "seal";

export function dataUrlToBytes(dataUrl: string) {
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function canvasToRaster(canvas: HTMLCanvasElement): Raster {
  const dataUrl = canvas.toDataURL("image/png");
  return {
    dataUrl,
    pngBytes: dataUrlToBytes(dataUrl),
    width: canvas.width,
    height: canvas.height
  };
}

function quoteFamily(family: string) {
  return family
    .split(",")
    .map((part) => `"${part.trim().replace(/^["']|["']$/g, "")}"`)
    .filter((part) => part !== '""')
    .join(", ");
}

function fontCss(size: number, family: string, fallback: string, weight = 400) {
  return `${weight} ${size}px ${quoteFamily(family)}, ${quoteFamily(fallback)}`;
}

function requireContext(canvas: HTMLCanvasElement, willRead: boolean) {
  const context = canvas.getContext("2d", willRead ? { willReadFrequently: true } : undefined);
  if (!context) throw new Error("브라우저에서 이미지를 만들 수 없습니다.");
  return context;
}

export function trimCanvas(source: HTMLCanvasElement, padding: number) {
  const context = requireContext(source, true);
  const { width, height } = source;
  const pixels = context.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = pixels[(y * width + x) * 4 + 3] ?? 0;
      if (alpha <= 8) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < 0) return null;

  const cropWidth = maxX - minX + 1;
  const cropHeight = maxY - minY + 1;
  const output = document.createElement("canvas");
  output.width = cropWidth + padding * 2;
  output.height = cropHeight + padding * 2;
  const outputContext = requireContext(output, false);
  outputContext.drawImage(source, minX, minY, cropWidth, cropHeight, padding, padding, cropWidth, cropHeight);
  return output;
}

function drawFlourish(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  color: string,
  size: number
) {
  context.save();
  context.strokeStyle = color;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = Math.max(3, size * 0.035);
  context.beginPath();
  context.moveTo(x + width * 0.04, y);
  context.bezierCurveTo(
    x + width * 0.28,
    y + size * 0.2,
    x + width * 0.62,
    y - size * 0.14,
    x + width * 0.98,
    y + size * 0.02
  );
  context.stroke();
  context.lineWidth = Math.max(2, size * 0.02);
  context.beginPath();
  context.moveTo(x + width * 0.74, y - size * 0.02);
  context.quadraticCurveTo(x + width * 1.06, y - size * 0.24, x + width * 0.9, y + size * 0.18);
  context.stroke();
  context.restore();
}

export function renderSignature(options: {
  text: string;
  fontFamily: string;
  fallbackFamily: string;
  color: string;
  slant: number;
  flourish: boolean;
}): Raster {
  const text = options.text.normalize("NFC").trim();
  if (!text) throw new Error("이름을 입력해주세요.");

  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 720;
  const context = requireContext(canvas, true);
  const maxWidth = 1500;
  let size = 280;
  context.font = fontCss(size, options.fontFamily, options.fallbackFamily);
  const measured = context.measureText(text).width;
  if (measured > maxWidth && measured > 0) size = Math.max(64, size * (maxWidth / measured));

  context.font = fontCss(size, options.fontFamily, options.fallbackFamily);
  const textWidth = context.measureText(text).width;
  const metrics = context.measureText(text);
  const ascent = metrics.actualBoundingBoxAscent || size * 0.82;
  const descent = metrics.actualBoundingBoxDescent || size * 0.2;

  context.save();
  context.translate(150, 90);
  context.transform(1, 0, options.slant, 1, 0, 0);
  context.font = fontCss(size, options.fontFamily, options.fallbackFamily);
  context.fillStyle = options.color;
  context.textBaseline = "alphabetic";
  const baseline = ascent + 8;
  context.fillText(text, 0, baseline);
  if (options.flourish) {
    drawFlourish(context, 0, baseline + Math.max(8, descent * 0.45), textWidth, options.color, size);
  }
  context.restore();

  const trimmed = trimCanvas(canvas, 28);
  if (!trimmed) throw new Error("서명을 만들지 못했습니다.");
  return canvasToRaster(trimmed);
}

function chordWidth(rx: number, ry: number, centerY: number, y: number) {
  const t = (y - centerY) / ry;
  const inside = 1 - t * t;
  if (inside <= 0) return 0;
  return 2 * rx * Math.sqrt(inside);
}

function hash01(x: number, y: number) {
  let hash = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967295;
}

function applyInkTexture(context: CanvasRenderingContext2D, amount: number) {
  const { width, height } = context.canvas;
  const image = context.getImageData(0, 0, width, height);
  const data = image.data;
  const alphaAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return 0;
    return data[(y * width + x) * 4 + 3] ?? 0;
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const alpha = data[index + 3] ?? 0;
      if (alpha < 8) continue;
      const edge =
        alphaAt(x - 2, y) < 24 ||
        alphaAt(x + 2, y) < 24 ||
        alphaAt(x, y - 2) < 24 ||
        alphaAt(x, y + 2) < 24;
      const noise = hash01(x, y);
      if (edge && noise < amount * 0.8) data[index + 3] = 0;
      else if (!edge && noise > 1 - amount * 0.045) data[index + 3] = Math.round(alpha * 0.4);
    }
  }

  context.putImageData(image, 0, 0);
}

function drawFittedGlyph(
  context: CanvasRenderingContext2D,
  char: string,
  cx: number,
  cy: number,
  boxW: number,
  boxH: number,
  family: string,
  fallback: string,
  weight: number
) {
  const ref = 400;
  context.font = fontCss(ref, family, fallback, weight);
  const metrics = context.measureText(char);
  let left = metrics.actualBoundingBoxLeft;
  let right = metrics.actualBoundingBoxRight;
  let ascent = metrics.actualBoundingBoxAscent;
  let descent = metrics.actualBoundingBoxDescent;
  if (!(left + right > ref * 0.15 && ascent + descent > ref * 0.15)) {
    left = right = ref * 0.46;
    ascent = ref * 0.74;
    descent = ref * 0.1;
  }
  const glyphW = Math.max(1, left + right);
  const glyphH = Math.max(1, ascent + descent);
  const scaleX = boxW / glyphW;
  const scaleY = boxH / glyphH;
  context.save();
  context.translate(cx, cy);
  context.scale(scaleX, scaleY);
  context.font = fontCss(ref, family, fallback, weight);
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillText(char, (left - right) / 2, (ascent - descent) / 2);
  context.restore();
}

export function renderStamp(options: {
  text: string;
  fontFamily: string;
  fallbackFamily: string;
  fontWeight?: number;
  color: string;
  shape: StampShape;
  layout: SealLayout;
  fit: StampFit;
  texture: boolean;
  appendIn: boolean;
  aspect: number;
}): Raster {
  const text = options.text.normalize("NFC").trim();
  if (!text) throw new Error("이름을 입력해주세요.");

  const longEdge = 1440;
  const aspect = options.aspect > 0 ? options.aspect : 1;
  const width = aspect >= 1 ? longEdge : Math.max(1, Math.round(longEdge * aspect));
  const height = aspect >= 1 ? Math.max(1, Math.round(longEdge / aspect)) : longEdge;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = requireContext(canvas, options.texture);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  const longSide = Math.max(width, height);
  const stroke = Math.max(12, longSide * 0.046);
  const pad = longSide * 0.04;
  const gap = stroke * (options.fit === "seal" ? 0.3 : 0.42);
  const tightness = options.fit === "seal" ? 0.99 : 0.97;
  const cx = width / 2;
  const cy = height / 2;
  const rx = width / 2 - pad;
  const ry = height / 2 - pad;
  const weight = options.fontWeight ?? 400;

  const frameLeft = cx - rx;
  const frameTop = cy - ry;
  const frameW = rx * 2;
  const frameH = ry * 2;
  const inset = stroke + gap;
  let box = {
    x: frameLeft + inset,
    y: frameTop + inset,
    w: frameW - inset * 2,
    h: frameH - inset * 2
  };
  let innerRx = 0;
  let innerRy = 0;
  if (options.shape === "circle") {
    const inner = Math.min(rx, ry) - inset;
    const half = inner * 0.702;
    box = { x: cx - half, y: cy - half, w: half * 2, h: half * 2 };
  } else if (options.shape === "ellipse") {
    innerRx = rx - inset;
    innerRy = ry - inset;
    box = { x: cx - innerRx, y: cy - innerRy, w: innerRx * 2, h: innerRy * 2 };
  }

  const glyphs = layoutSealGlyphs(text, options.layout, options.layout === "grid" && options.appendIn);
  context.save();
  context.beginPath();
  if (options.shape === "square") {
    context.rect(frameLeft + stroke, frameTop + stroke, frameW - stroke * 2, frameH - stroke * 2);
  } else {
    context.ellipse(cx, cy, Math.max(1, rx - stroke), Math.max(1, ry - stroke), 0, 0, Math.PI * 2);
  }
  context.clip();
  context.fillStyle = options.color;

  for (const glyph of glyphs) {
    const slotW = Math.max(8, box.w * glyph.slotW);
    const slotH = Math.max(8, box.h * glyph.slotH);
    const glyphCx = box.x + glyph.x * box.w;
    const glyphCy = box.y + glyph.y * box.h;
    let drawW = slotW * tightness;
    const drawH = slotH * tightness;
    if (options.shape === "ellipse" && innerRx > 0 && innerRy > 0) {
      drawW = Math.min(drawW, chordWidth(innerRx, innerRy, cy, glyphCy) * tightness);
    }
    drawFittedGlyph(
      context,
      glyph.char,
      glyphCx,
      glyphCy,
      Math.max(8, drawW),
      Math.max(8, drawH),
      options.fontFamily,
      options.fallbackFamily,
      weight
    );
  }
  context.restore();

  context.strokeStyle = options.color;
  context.lineWidth = stroke;
  context.lineJoin = "miter";
  context.miterLimit = 2;
  context.beginPath();
  if (options.shape === "square") {
    context.rect(frameLeft + stroke / 2, frameTop + stroke / 2, frameW - stroke, frameH - stroke);
  } else {
    context.ellipse(cx, cy, Math.max(1, rx - stroke / 2), Math.max(1, ry - stroke / 2), 0, 0, Math.PI * 2);
  }
  context.stroke();

  if (options.texture) applyInkTexture(context, 0.42);
  return canvasToRaster(canvas);
}

export function rasterFromCanvas(source: HTMLCanvasElement, padding = 20): Raster | null {
  const trimmed = trimCanvas(source, padding);
  if (!trimmed) return null;
  return canvasToRaster(trimmed);
}

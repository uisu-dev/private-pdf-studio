export type SealLayout = "vertical" | "horizontal" | "grid";

export type SealGlyph = {
  char: string;
  /** Center from the left of the content box, 0–1. */
  x: number;
  /** Center from the top of the content box, 0–1. */
  y: number;
  slotW: number;
  slotH: number;
};

/** Graphemes with whitespace removed. Three-character names can gain a trailing 인. */
export function sealCharacters(name: string, appendIn: boolean) {
  const chars = Array.from(name.normalize("NFC").replace(/\s+/g, ""));
  if (appendIn && chars.length === 3) return [...chars, "인"];
  return chars;
}

export function layoutSealGlyphs(name: string, layout: SealLayout, appendIn: boolean): SealGlyph[] {
  const chars = sealCharacters(name, appendIn);
  if (chars.length === 0) return [];
  if (layout === "horizontal") return row(chars);
  if (layout === "vertical") return column(chars);
  return grid(chars);
}

/**
 * Vertical name seals. Two syllables sit in the middle of the oval with a
 * wider gap; three and four syllables share the height more evenly.
 */
function column(chars: string[]): SealGlyph[] {
  const count = chars.length;
  const margin = count <= 1 ? 0.18 : count === 2 ? 0.09 : count === 3 ? 0.02 : 0.015;
  const gap = count <= 1 ? 0 : count === 2 ? 0.1 : count === 3 ? 0.025 : 0.02;
  const slotW = count <= 1 ? 0.72 : 1;
  const inner = 1 - margin * 2;
  const slotH = (inner - gap * (count - 1)) / count;
  return chars.map((char, index) => ({
    char,
    x: 0.5,
    y: margin + index * (slotH + gap) + slotH / 2,
    slotW,
    slotH
  }));
}

function row(chars: string[]): SealGlyph[] {
  const slotW = 1 / chars.length;
  return chars.map((char, index) => ({
    char,
    x: slotW * (index + 0.5),
    y: 0.5,
    slotW,
    slotH: 1
  }));
}

/**
 * Modern seal order, left to right then top to bottom.
 * 홍길동인 is therefore
 *   홍 길
 *   동 인
 * Two syllables stack in the center. A leftover last row is centered.
 */
function grid(chars: string[]): SealGlyph[] {
  if (chars.length === 1) {
    return [{ char: chars[0] ?? "", x: 0.5, y: 0.5, slotW: 0.78, slotH: 0.78 }];
  }
  if (chars.length === 2) {
    return [
      { char: chars[0] ?? "", x: 0.5, y: 0.27, slotW: 0.88, slotH: 0.46 },
      { char: chars[1] ?? "", x: 0.5, y: 0.73, slotW: 0.88, slotH: 0.46 }
    ];
  }
  if (chars.length === 3) {
    return [
      { char: chars[0] ?? "", x: 0.25, y: 0.25, slotW: 0.5, slotH: 0.5 },
      { char: chars[1] ?? "", x: 0.75, y: 0.25, slotW: 0.5, slotH: 0.5 },
      { char: chars[2] ?? "", x: 0.5, y: 0.75, slotW: 0.5, slotH: 0.5 }
    ];
  }

  const columns = 2;
  const rows = Math.ceil(chars.length / columns);
  const slotW = 1 / columns;
  const slotH = 1 / rows;
  return chars.map((char, index) => {
    const rowIndex = Math.floor(index / columns);
    const col = index % columns;
    const rowCount = Math.min(columns, chars.length - rowIndex * columns);
    return {
      char,
      x: (col + 0.5) / rowCount,
      y: slotH * (rowIndex + 0.5),
      slotW,
      slotH
    };
  });
}

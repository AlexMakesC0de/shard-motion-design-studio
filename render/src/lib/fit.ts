/** The space a block of copy may fill, in px. */
export type Space = { width: number; height: number };
type Face = { fontFamily: string; fontWeight: number; lineHeight?: number };

let context: CanvasRenderingContext2D | null = null;

const widthAt100 = (text: string, face: Face) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return text.length * 60;
  context.font = `${face.fontWeight} 100px ${face.fontFamily}`;
  return context.measureText(text).width;
};

/** The largest type size, up to `max`, at which every line fits without wrapping. */
export const fitLines = (lines: string[], face: Face, space: Space, max: number) => {
  const widest = Math.max(1, ...lines.map((line) => widthAt100(line, face)));
  const byHeight = space.height / Math.max(1, lines.length) / (face.lineHeight ?? 1.25);
  return Math.min(max, (space.width / widest) * 100, byHeight);
};

/** The largest type size, up to `max`, at which the text fits once its words wrap. */
export const fitWrapped = (text: string, face: Face, space: Space, max: number) => {
  const words = text.split(/\s+/).filter(Boolean).map((word) => widthAt100(word, face));
  const gap = widthAt100(" ", face);
  for (let size = max; size > 8; size *= 0.95) {
    const limit = (space.width / size) * 100;
    let rows = 1;
    let used = 0;
    for (const word of words) {
      if (used && used + gap + word > limit) {
        rows += 1;
        used = word;
      } else used += (used ? gap : 0) + word;
    }
    if (Math.max(0, ...words) <= limit && rows * size * (face.lineHeight ?? 1.25) <= space.height) return size;
  }
  return 8;
};

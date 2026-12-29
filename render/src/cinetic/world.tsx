// Cut down from Cinetic's world.tsx to what the copied pieces use: parseColor and luminance.
type RGB = [number, number, number];

/** Parse #rgb, #rrggbb(aa) or rgb()/rgba() to 0-255 channels; null if it cannot. */
export const parseColor = (c: string): RGB | null => {
  const s = c.trim();
  if (s.startsWith('#')) {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map((x) => x + x).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return Number.isNaN(n) ? null : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i);
  return m ? [+m[1], +m[2], +m[3]] : null;
};

/** Luma 0-1 (Rec. 709 weights on the sRGB values): the light/dark measure Ground and Grain use (0.5 splits them). */
export const luminance = (c: string) => {
  const rgb = parseColor(c);
  if (!rgb) return 0.5;
  return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
};

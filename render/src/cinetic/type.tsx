// Cut down from Cinetic's type.tsx to what the copied pieces use: mixColor and useTextLayout.
import React from 'react';
import { continueRender, delayRender } from 'remotion';
import { clamp } from './motion';

/** Parse #rgb, #rrggbb or rgb(r, g, b) to [r, g, b]. */
const rgbOf = (c: string): [number, number, number] => {
  const m = c.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  let h = c.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Blend two colours (#rgb, #rrggbb or rgb()). p = 0 gives a, 1 gives b. */
export const mixColor = (a: string, b: string, p: number) => {
  const A = rgbOf(a);
  const B = rgbOf(b);
  const q = clamp(p);
  return `rgb(${Math.round(A[0] + (B[0] - A[0]) * q)}, ${Math.round(A[1] + (B[1] - A[1]) * q)}, ${Math.round(A[2] + (B[2] - A[2]) * q)})`;
};

/** Resolves once the exact face of a style (its weight, slant and size) has loaded, not only the faces already in use. */
const whenFace = (style: React.CSSProperties, text: string): Promise<unknown> => {
  const size = typeof style.fontSize === 'number' ? `${style.fontSize}px` : style.fontSize ?? '16px';
  const spec = `${style.fontStyle ?? 'normal'} ${style.fontWeight ?? 400} ${size} ${style.fontFamily ?? 'sans-serif'}`;
  let load: Promise<unknown>;
  try {
    load = document.fonts.load(spec, text || 'x');
  } catch {
    load = Promise.resolve();
  }
  return load.catch(() => null).then(() => document.fonts.ready);
};

/** A box inside a set line, in px from the line box's top-left corner. */
export type TextRect = { x: number; y: number; width: number; height: number; cx: number; cy: number };
/**
 * Where a character or a word sits in a set line. The box is the glyph's advance and the face's line (as the browser
 * lays it out), `ink` the drawn shape (the dot of a full stop, the bowl of an o), `baseline` the baseline's y and `xMid`
 * the y of the x-height's centre: centre a dot or an object on a lowercase letter at (cx, xMid).
 */
export type GlyphBox = TextRect & { ink: TextRect; baseline: number; xMid: number };
/** A set line measured: its box, the baseline, the x-height and every character's and word's box. */
export type TextLayout = { ready: boolean; width: number; height: number; baseline: number; xHeight: number; xMid: number; chars: GlyphBox[]; words: GlyphBox[] };

const rect = (x: number, y: number, width: number, height: number): TextRect => ({ x, y, width, height, cx: x + width / 2, cy: y + height / 2 });
const union = (a: TextRect[]): TextRect => {
  const x0 = Math.min(...a.map((r) => r.x));
  const y0 = Math.min(...a.map((r) => r.y));
  const x1 = Math.max(...a.map((r) => r.x + r.width));
  const y1 = Math.max(...a.map((r) => r.y + r.height));
  return rect(x0, y0, x1 - x0, y1 - y0);
};
const EMPTY_BOX: GlyphBox = { ...rect(0, 0, 0, 0), ink: rect(0, 0, 0, 0), baseline: 0, xMid: 0 };

/**
 * Measure a line of text as the browser sets it, once the fonts have loaded (the render waits; zeros until then): the
 * box of every character and word relative to the line's own box (its left edge and the top of its line, with the
 * style's `lineHeight`: pass the one the line is drawn with, `<Words>` sets 1.04). For moves that start from a glyph:
 * the full stop that becomes the mark, the camera diving into the o, a dot landing on an i.
 *
 *   const L = useTextLayout('Ship it.', type);       // L.width, L.chars, L.words, L.baseline, L.xMid
 *   const dot = L.chars[L.chars.length - 1].ink;      // the full stop's drawn dot: dot.cx, dot.cy, dot.width
 *   // on screen, for a line centred at (960, 540): x = 960 - L.width / 2 + dot.cx, y = 540 - L.height / 2 + dot.cy
 */
export const useTextLayout = (text: string, style: React.CSSProperties): TextLayout => {
  const [layout, setLayout] = React.useState<TextLayout>({ ready: false, width: 0, height: 0, baseline: 0, xHeight: 0, xMid: 0, chars: [], words: [] });
  const [handle] = React.useState(() => delayRender('measure text layout'));
  const done = React.useRef(false);
  const key = JSON.stringify([text, style.fontFamily, style.fontSize, style.fontWeight, style.letterSpacing, style.fontStyle, style.lineHeight, style.fontVariationSettings, style.fontFeatureSettings]);
  React.useLayoutEffect(() => {
    let alive = true;
    whenFace(style, text).then(() => {
      if (!alive) return;
      const el = document.createElement('div');
      Object.assign(el.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre', left: '-9999px', top: '0', display: 'inline-block' });
      for (const [k, v] of Object.entries(style)) (el.style as unknown as Record<string, string>)[k] = typeof v === 'number' && k !== 'fontWeight' && k !== 'lineHeight' ? `${v}px` : String(v);
      Object.assign(el.style, { position: 'absolute', left: '-9999px', top: '0', transform: 'none', whiteSpace: 'pre', display: 'inline-block' });
      const node = document.createTextNode(text);
      const base = document.createElement('span');
      Object.assign(base.style, { display: 'inline-block', width: '0', height: '0', verticalAlign: 'baseline' });
      const ex = document.createElement('span');
      Object.assign(ex.style, { position: 'absolute', left: '0', top: '0', width: '1px', height: '1ex' });
      el.append(node, base, ex);
      document.body.appendChild(el);
      const box = el.getBoundingClientRect();
      const baseline = base.getBoundingClientRect().bottom - box.top;
      const xHeight = ex.getBoundingClientRect().height;
      const xMid = baseline - xHeight / 2;
      // the drawn shape of each character from the canvas's metrics of the same face
      const ctx = document.createElement('canvas').getContext('2d');
      const cs = getComputedStyle(el);
      if (ctx) ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const range = document.createRange();
      const chars: GlyphBox[] = [];
      let off = 0;
      for (const ch of Array.from(text)) {
        range.setStart(node, off);
        range.setEnd(node, off + ch.length);
        off += ch.length;
        const r = range.getBoundingClientRect();
        const g = rect(r.left - box.left, r.top - box.top, r.width, r.height);
        const m = ctx && ch.trim() ? ctx.measureText(ch) : null;
        const ink = m ? rect(g.x - m.actualBoundingBoxLeft, baseline - m.actualBoundingBoxAscent, m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) : rect(g.cx, baseline, 0, 0);
        chars.push({ ...g, ink, baseline, xMid });
      }
      const words: GlyphBox[] = [];
      const cps = Array.from(text);
      let i = 0;
      while (i < cps.length) {
        if (!cps[i].trim()) {
          i++;
          continue;
        }
        let j = i;
        while (j < cps.length && cps[j].trim()) j++;
        const part = chars.slice(i, j);
        words.push({ ...union(part), ink: union(part.map((c) => c.ink)), baseline, xMid });
        i = j;
      }
      el.remove();
      setLayout({ ready: true, width: box.width, height: box.height, baseline, xHeight, xMid, chars, words });
      if (!done.current) {
        done.current = true;
        continueRender(handle);
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, handle]);
  return layout;
};

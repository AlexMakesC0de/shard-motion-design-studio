import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { withBrand, type BaseProps } from "../lib/brand";
import { inkOn } from "../lib/color";
import { fitLines } from "../lib/fit";
import { live } from "../cinetic/motion";
import { MarkPhrase, type PhraseMark } from "../cinetic/library/type/MarkPhrase";
import { RiseLine } from "../cinetic/library/type/RiseLine";

export type HighlightLineProps = BaseProps & {
  lines: string[];
  /** The words to mark, as they appear in one of the lines. */
  highlight?: string;
  mark?: "highlight" | "underline";
};

export const highlightLineDefaults: HighlightLineProps = {
  lines: ["Know the price", "before you press go"],
  highlight: "the price",
  mark: "highlight",
  durationS: 4,
};

const plain = (word: string) => word.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);

/** First and last word of the phrase in the line, or null when the line does not hold it. */
const findPhrase = (line: string, phrase: string) => {
  const words = wordsOf(line).map(plain);
  const wanted = wordsOf(phrase).map(plain);
  if (!wanted.length) return null;
  for (let from = 0; from + wanted.length <= words.length; from++) {
    if (wanted.every((word, i) => words[from + i] === word)) return { from, to: from + wanted.length - 1 };
  }
  return null;
};

/** Lines rise into place, then one phrase is marked. */
export const HighlightLine: React.FC<HighlightLineProps> = (props) => {
  const { highlight = "", mark = "highlight" } = props;
  const lines = props.lines.map((line) => wordsOf(line).join(" ")).filter(Boolean);
  const brand = withBrand(props.brand);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const k = fps / 30;

  const face = { fontFamily: brand.fontFamily, fontWeight: 700 };
  const size = fitLines(lines, face, { width: width * 0.84, height: height * 0.7 }, Math.min(width, height) * 0.14);
  const pitch = size * 1.25;

  const starts: number[] = [];
  let next = 4 * k;
  for (const line of lines) {
    starts.push(next);
    next += wordsOf(line).length * 3 * k;
  }
  const landed = next + 12 * k;
  const target = lines.findIndex((line) => findPhrase(line, highlight));

  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.bg }}>
      <AbsoluteFill style={{ transform: live(frame, { fps, roll: 0 }).transform }}>
        {lines.map((line, i) => {
          const y = height / 2 + (i - (lines.length - 1) / 2) * pitch;
          const shared = { text: line, size, y, color: brand.colors.fg, font: brand.fontFamily, weight: face.fontWeight };
          const phrase = i === target ? findPhrase(line, highlight) : null;
          if (!phrase || frame < landed) return <RiseLine key={i} {...shared} at={starts[i]} gap={3 * k} dur={14 * k} />;
          const drawn: PhraseMark = {
            ...phrase,
            at: landed + 2 * k,
            kind: mark,
            color: brand.colors.accent,
            ink: inkOn(brand.colors.accent),
            dur: (mark === "highlight" ? 12 : 14) * k,
          };
          return <MarkPhrase key={i} {...shared} marks={[drawn]} />;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

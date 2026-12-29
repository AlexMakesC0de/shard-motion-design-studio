import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { withBrand, type BaseProps } from "../lib/brand";
import { fitLines } from "../lib/fit";
import { live } from "../cinetic/motion";
import { BlurSweep } from "../cinetic/library/type/BlurSweep";
import { GradientPass } from "../cinetic/library/type/GradientPass";

export type FocusTypeProps = BaseProps & {
  lines: string[];
  /** "blur" sharpens the letters from a blur; "color" runs the accent colour through them. */
  effect?: "blur" | "color";
};

export const focusTypeDefaults: FocusTypeProps = {
  lines: ["Every shot starts", "with a plan"],
  effect: "blur",
  durationS: 5,
};

/** A calm line that appears letter by letter, left to right. */
export const FocusType: React.FC<FocusTypeProps> = (props) => {
  const { effect = "blur" } = props;
  const lines = props.lines.map((line) => line.trim()).filter(Boolean);
  const brand = withBrand(props.brand);
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  const face = { fontFamily: brand.fontFamily, fontWeight: 600 };
  const size = fitLines(lines, face, { width: width * 0.84, height: height * 0.7 }, Math.min(width, height) * 0.12);

  const letters = lines.map((line) => Array.from(line).length);
  const total = letters.reduce((sum, n) => sum + n, 0);
  // Long copy speeds up so the last letter lands with two fifths of the card left to read it.
  const speed = Math.max((effect === "color" ? 1.4 : 0.8) * (30 / fps), (total + 8) / (durationInFrames * 0.6));

  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.bg }}>
      <AbsoluteFill style={{ transform: live(frame, { fps, roll: 0 }).transform }}>
        {lines.map((text, i) => {
          const before = letters.slice(0, i).reduce((sum, n) => sum + n, 0);
          const shared = {
            text,
            size,
            speed,
            at: 4 + before / speed,
            y: height / 2 + (i - (lines.length - 1) / 2) * size * 1.25,
            color: brand.colors.fg,
            font: brand.fontFamily,
            weight: face.fontWeight,
          };
          return effect === "color" ? (
            <GradientPass key={i} {...shared} stops={[brand.colors.accent]} inkAfter={(18 * fps) / 30} inkSpeed={speed} />
          ) : (
            <BlurSweep key={i} {...shared} blur={size * 0.14} />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

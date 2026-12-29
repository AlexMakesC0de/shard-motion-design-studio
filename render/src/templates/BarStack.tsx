import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { withBrand, type BaseProps } from "../lib/brand";
import { inkOn } from "../lib/color";
import { fitLines } from "../lib/fit";
import { BarStack as Stack } from "../cinetic/library/type/BarStack";

export type BarStackProps = BaseProps & {
  /** One or two words each; three lines read best. */
  lines: string[];
  /** Which line sits on the accent bar. */
  bar?: "first" | "middle" | "last";
};

export const barStackDefaults: BarStackProps = {
  lines: ["Plan it", "Price it", "Film it"],
  bar: "middle",
  durationS: 3,
};

/** Big stacked lines slide in while a solid bar wipes behind one of them. */
export const BarStack: React.FC<BarStackProps> = (props) => {
  const lines = props.lines.map((line) => line.trim()).filter(Boolean);
  const brand = withBrand(props.brand);
  const { fps, width, height } = useVideoConfig();

  const face = { fontFamily: brand.fontFamily, fontWeight: 800, lineHeight: 1 };
  const size = fitLines(lines, face, { width: width * 0.62, height: height * 0.8 }, Math.min(width, height) * 0.24);
  const bar = props.bar === "first" ? 0 : props.bar === "last" ? lines.length - 1 : Math.floor((lines.length - 1) / 2);
  const step = (width / 1920) * (30 / fps);

  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.bg }}>
      <Stack
        lines={lines}
        bar={bar}
        size={size}
        dur={(9 * fps) / 30}
        offsets={lines.map((_, i) => (i % 2 ? 0.35 : -0.35))}
        drift={lines.map((_, i) => (i % 2 ? -3 : 3) * step)}
        color={brand.colors.fg}
        barColor={brand.colors.accent}
        barInk={inkOn(brand.colors.accent)}
        font={brand.fontFamily}
        weight={face.fontWeight}
      />
    </AbsoluteFill>
  );
};

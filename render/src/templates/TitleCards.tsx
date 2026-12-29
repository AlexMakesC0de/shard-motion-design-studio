import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { withBrand, type BaseProps, type Brand } from "../lib/brand";
import { inkOn } from "../lib/color";
import { fitWrapped } from "../lib/fit";
import { live } from "../cinetic/motion";
import { mixColor } from "../cinetic/type";
import { DotLattice } from "../cinetic/library/grounds/DotLattice";
import { HairlineGrid } from "../cinetic/library/grounds/HairlineGrid";
import { OrbitLines } from "../cinetic/library/grounds/OrbitLines";
import { DotReveal } from "../cinetic/library/turns/DotReveal";
import { GrowIris } from "../cinetic/library/turns/GrowIris";
import { PixelStair } from "../cinetic/library/turns/PixelStair";
import { RiseLine } from "../cinetic/library/type/RiseLine";

type Transition = "dots" | "circle" | "pixels";
type Background = "plain" | "dots" | "grid" | "circles";

export type TitleCardsProps = BaseProps & {
  /** One short statement per card, in order. */
  cards: string[];
  transition?: Transition;
  background?: Background;
};

export const titleCardsDefaults: TitleCardsProps = {
  cards: ["Plan the film", "See the price", "Then press go"],
  transition: "dots",
  background: "grid",
  durationS: 7,
};

/** Frames at 30 fps before the next card is readable, so its words rise once they can be seen. */
const TEXT_DELAY: Record<Transition, number> = { dots: 20, circle: 3, pixels: 12 };

const Ground: React.FC<{ kind: Background; ground: string; line: string }> = ({ kind, ground, line }) => {
  if (kind === "dots") return <DotLattice ground={ground} color={line} pitch={0.022} size={0.3} shape="round" base={0.35} lit={0.4} />;
  if (kind === "grid") return <HairlineGrid ground={ground} color={line} at={-1} dur={1} />;
  if (kind === "circles") return <OrbitLines ground={ground} color={line} at={-30} />;
  return <AbsoluteFill style={{ backgroundColor: ground }} />;
};

const Card: React.FC<{ text: string; delay: number; background: Background; brand: Brand; accent: boolean }> = ({ text, delay, background, brand, accent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const k = fps / 30;
  const ground = accent ? brand.colors.accent : brand.colors.bg;
  const ink = accent ? inkOn(brand.colors.accent) : brand.colors.fg;
  const maxWidth = width * 0.8;
  const size = fitWrapped(text, { fontFamily: brand.fontFamily, fontWeight: 700 }, { width: maxWidth, height: height * 0.6 }, Math.min(width, height) * 0.15);
  return (
    <AbsoluteFill>
      <Ground kind={background} ground={ground} line={mixColor(ground, ink, 0.2)} />
      <AbsoluteFill style={{ transform: live(frame, { fps, roll: 0 }).transform }}>
        <RiseLine text={text} at={delay} gap={3 * k} dur={14 * k} maxWidth={maxWidth} size={size} color={ink} font={brand.fontFamily} weight={700} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Short statements, one per card, joined by a drawn transition. Cards alternate the background and accent colours. */
export const TitleCards: React.FC<TitleCardsProps> = (props) => {
  const { transition = "dots", background = "grid" } = props;
  const cards = props.cards.map((card) => card.trim()).filter(Boolean);
  const brand = withBrand(props.brand);
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const k = fps / 30;

  const each = durationInFrames / Math.max(1, cards.length);
  const startOf = (i: number) => Math.round(i * each);
  const scene = (i: number) => (
    <Sequence key={i} from={startOf(i)} layout="none">
      <Card text={cards[i]} delay={(i === 0 ? 4 : TEXT_DELAY[transition]) * k} background={background} brand={brand} accent={i % 2 === 1} />
    </Sequence>
  );

  if (!cards.length) return <AbsoluteFill style={{ backgroundColor: brand.colors.bg }} />;
  let current = 0;
  while (current + 1 < cards.length && frame >= startOf(current + 1)) current += 1;
  if (current === 0) return <AbsoluteFill>{scene(0)}</AbsoluteFill>;

  const turn = { from: scene(current - 1), to: scene(current), at: startOf(current), speed: 1 / k };
  if (transition === "circle") return <GrowIris {...turn} x={width / 2} y={height / 2} r0={Math.min(width, height) * 0.06} dur={12} inner={0.9} />;
  if (transition === "pixels") return <PixelStair {...turn} />;
  return <DotReveal {...turn} origin="left" mosaic={false} pitch={Math.max(16, Math.round(Math.min(width, height) / 30))} />;
};

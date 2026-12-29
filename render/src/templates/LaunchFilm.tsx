import React from "react";
import { AbsoluteFill, Audio, Freeze, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { withBrand, type BaseProps, type Brand } from "../lib/brand";
import { inkOn } from "../lib/color";
import { TEXT_DELAY, TURN_FRAMES, Turn, type Transition } from "../lib/turn";
import { mixColor } from "../cinetic/type";
import { BarStack, type BarStackProps } from "./BarStack";
import { FocusType, type FocusTypeProps } from "./FocusType";
import { HighlightLine, type HighlightLineProps } from "./HighlightLine";
import { LogoReveal, type LogoRevealProps } from "./LogoReveal";
import { StatReveal, type StatRevealProps } from "./StatReveal";
import { UiDemo, type UiDemoProps } from "./UiDemo";

type Common = {
  /** How long the scene holds. By default it follows how much there is to read. */
  seconds?: number;
  /** "accent" puts the scene on the accent colour. By default every second text scene is. */
  tone?: "plain" | "accent";
  /** How this scene arrives, when it differs from the film's transition. */
  transition?: Transition;
};
type Own<P> = Omit<P, keyof BaseProps>;

export type FilmScene = Common &
  (
    | ({ type: "highlight" } & Own<HighlightLineProps>)
    | ({ type: "focus" } & Own<FocusTypeProps>)
    | ({ type: "stack" } & Own<BarStackProps>)
    | ({ type: "numbers" } & Own<StatRevealProps>)
    | ({ type: "screens" } & Own<UiDemoProps>)
    | ({ type: "logo" } & Own<LogoRevealProps>)
  );

export type LaunchFilmProps = BaseProps & {
  scenes: FilmScene[];
  /** "dots", "circle" or "pixels". */
  transition?: Transition;
  /** Audio as a data: URL. `kie` and the launch-video skill fill it from a file. */
  music?: string;
};

export const launchFilmDefaults: LaunchFilmProps = {
  scenes: [
    { type: "focus", lines: ["Every film starts", "with one sentence"] },
    { type: "highlight", lines: ["Know the price", "before you press go"], highlight: "the price" },
    { type: "stack", lines: ["Plan it", "Price it", "Film it"] },
    { type: "logo", wordmark: "Shard", tagline: "Films from your coding agent" },
  ],
  transition: "dots",
  durationS: 16,
};

const MAX_FILM_S = 90;
const TEXT_TYPES = ["highlight", "focus", "stack"];
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const sceneSeconds = (scene: FilmScene) => {
  if (scene.seconds) return clamp(scene.seconds, 1, 15);
  if (scene.type === "numbers") return clamp(2.6 + 0.7 * scene.stats.length, 3, 8);
  if (scene.type === "screens") return clamp(3 * scene.steps.length, 3, 15);
  if (scene.type === "logo") return 3.6;
  const words = scene.lines.join(" ").split(/\s+/).filter(Boolean).length;
  return clamp(1.8 + 0.28 * words, 2.4, 5.5);
};

/** The film's length when none is asked for: the sum of its scenes. */
export const filmSeconds = (scenes: FilmScene[]) => clamp(scenes.reduce((sum, scene) => sum + sceneSeconds(scene), 0), 1, MAX_FILM_S);

/** The frame each scene starts on, once the scenes are stretched to fill the film. */
const startsOf = (scenes: FilmScene[], durationInFrames: number) => {
  const lengths = scenes.map(sceneSeconds);
  const total = lengths.reduce((sum, s) => sum + s, 0) || 1;
  return scenes.map((_, i) => Math.round((lengths.slice(0, i).reduce((sum, s) => sum + s, 0) / total) * durationInFrames));
};

const onAccent = (brand: Brand): Brand => {
  const { accent } = brand.colors;
  const ink = inkOn(accent);
  return { ...brand, colors: { bg: accent, fg: ink, accent: ink, muted: mixColor(accent, ink, 0.75) } };
};

const Content: React.FC<{ scene: FilmScene; brand: Brand }> = ({ scene, brand }) => {
  switch (scene.type) {
    case "highlight":
      return <HighlightLine {...scene} brand={brand} />;
    case "focus":
      return <FocusType {...scene} brand={brand} />;
    case "stack":
      return <BarStack {...scene} brand={brand} />;
    case "numbers":
      return <StatReveal {...scene} brand={brand} />;
    case "screens":
      return <UiDemo {...scene} brand={brand} />;
    case "logo":
      return <LogoReveal fadeOut={false} {...scene} brand={brand} />;
    default:
      throw new Error(`Unknown scene type "${(scene as { type: string }).type}". Use highlight, focus, stack, numbers, screens or logo.`);
  }
};

const Music: React.FC<{ src: string }> = ({ src }) => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <Audio
      src={src}
      loop
      volume={(f) => interpolate(f, [0, fps * 0.3, durationInFrames - fps * 1.5, durationInFrames - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  );
};

/** A launch video from a list of scenes, each drawn by one of the other templates. */
export const LaunchFilm: React.FC<LaunchFilmProps> = (props) => {
  const { scenes, transition = "dots", music } = props;
  const brand = withBrand(props.brand);
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const k = fps / 30;

  const starts = startsOf(scenes, durationInFrames);
  const turnOf = (i: number) => scenes[i].transition ?? transition;

  const text = scenes.map((scene, i) => (TEXT_TYPES.includes(scene.type) ? i : -1)).filter((i) => i >= 0);
  const sceneAt = (i: number) => {
    const scene = scenes[i];
    const accent = scene.tone ? scene.tone === "accent" : text.indexOf(i) % 2 === 1;
    const look = accent ? onAccent(brand) : brand;
    const from = starts[i] + (i === 0 ? 0 : Math.round(TEXT_DELAY[turnOf(i)] * k));
    const until = i === scenes.length - 1 ? durationInFrames : starts[i + 1] + Math.round(TURN_FRAMES * k);
    return (
      <AbsoluteFill key={i} style={{ backgroundColor: look.colors.bg }}>
        <Sequence from={from} durationInFrames={Math.max(1, until - from)}>
          <Content scene={scene} brand={look} />
        </Sequence>
      </AbsoluteFill>
    );
  };

  if (!scenes.length) return <AbsoluteFill style={{ backgroundColor: brand.colors.bg }} />;
  let current = 0;
  while (current + 1 < scenes.length && frame >= starts[current + 1]) current += 1;

  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.bg }}>
      {current === 0 ? sceneAt(0) : <Turn kind={turnOf(current)} from={sceneAt(current - 1)} to={sceneAt(current)} at={starts[current]} />}
      {music?.startsWith("data:audio/") ? <Music src={music} /> : null}
    </AbsoluteFill>
  );
};

/** As long as the film, but only frame 0, 1, 2 and so on are drawn: frame n is scene n, just before it gives way. */
export const LaunchFilmStills: React.FC<LaunchFilmProps> = (props) => {
  const scene = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const next = startsOf(props.scenes, durationInFrames)[scene + 1] ?? durationInFrames;
  return (
    <Freeze frame={next - 2}>
      <LaunchFilm {...props} music={undefined} />
    </Freeze>
  );
};

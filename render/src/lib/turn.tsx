import React from "react";
import { useVideoConfig } from "remotion";
import { DotReveal } from "../cinetic/library/turns/DotReveal";
import { GrowIris } from "../cinetic/library/turns/GrowIris";
import { PixelStair } from "../cinetic/library/turns/PixelStair";

export type Transition = "dots" | "circle" | "pixels";

/** Frames at 30 fps before the next scene is readable, so its words move once they can be seen. */
export const TEXT_DELAY: Record<Transition, number> = { dots: 20, circle: 3, pixels: 12 };

/** Frames at 30 fps the previous scene must stay on screen underneath. */
export const TURN_FRAMES = 36;

/** Covers one scene with the next, starting at frame `at`. */
export const Turn: React.FC<{ kind: Transition; from: React.ReactNode; to: React.ReactNode; at: number }> = ({ kind, from, to, at }) => {
  const { fps, width, height } = useVideoConfig();
  const turn = { from, to, at, speed: 30 / fps };
  if (kind === "circle") return <GrowIris {...turn} x={width / 2} y={height / 2} r0={Math.min(width, height) * 0.06} dur={12} inner={0.9} />;
  if (kind === "pixels") return <PixelStair {...turn} />;
  return <DotReveal {...turn} origin="left" mosaic={false} pitch={Math.max(16, Math.round(Math.min(width, height) / 30))} />;
};

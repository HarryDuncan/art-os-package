import { applyEasing } from "../../parameter-control/timeline/easing";
import {
  OverlayKeyframe,
  OverlayPlaybackShape,
} from "./types";

const lerp = (from: number, to: number, t: number): number =>
  from + (to - from) * t;

const applyKeyframe = <T extends OverlayPlaybackShape>(
  shape: T,
  frame: OverlayKeyframe,
): T => ({
  ...shape,
  x: frame.x,
  y: frame.y,
  width: frame.width,
  height: frame.height,
  rotation: frame.rotation,
  opacity: frame.opacity,
});

/**
 * Pose of each shape at `time`. Shapes with no keyframes stay still.
 * Segments use linear easing so the kiosk matches the editor preview.
 */
export const sampleOverlayShapes = <T extends OverlayPlaybackShape>(
  shapes: T[],
  keyframes: OverlayKeyframe[],
  time: number,
): T[] =>
  shapes.map((shape) => {
    const frames = keyframes
      .filter((frame) => frame.shapeId === shape.id)
      .sort((a, b) => a.time - b.time);
    if (frames.length === 0) return shape;

    const first = frames[0];
    if (time <= first.time) return applyKeyframe(shape, first);

    const last = frames[frames.length - 1];
    if (time >= last.time) return applyKeyframe(shape, last);

    let previous = first;
    let next = last;
    for (let index = 0; index < frames.length - 1; index += 1) {
      if (time >= frames[index].time && time <= frames[index + 1].time) {
        previous = frames[index];
        next = frames[index + 1];
        break;
      }
    }

    const span = next.time - previous.time;
    const eased = applyEasing(span <= 0 ? 1 : (time - previous.time) / span, "linear");
    return {
      ...shape,
      x: lerp(previous.x, next.x, eased),
      y: lerp(previous.y, next.y, eased),
      width: lerp(previous.width, next.width, eased),
      height: lerp(previous.height, next.height, eased),
      rotation: lerp(previous.rotation, next.rotation, eased),
      opacity: lerp(previous.opacity, next.opacity, eased),
    };
  });

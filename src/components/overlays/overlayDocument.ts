import { Asset } from "../../assets/types";
import {
  OverlayKeyframe,
  OverlayPlayback,
  OverlayPlaybackShape,
  OverlayTimeline,
} from "./types";

const OVERLAY_ID_RE = /overlays\/([A-Za-z0-9_-]+)\.png/i;

const asNumber = (value: unknown, fallback: number): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** Overlay id stored in an `assets/overlays/{id}.png` path. */
export const overlayIdFromAsset = (asset: Asset): string | null => {
  const candidates = [asset.path, asset.fileName];
  for (const raw of candidates) {
    if (!raw) continue;
    const match = raw.replace(/\\/g, "/").match(OVERLAY_ID_RE);
    if (match) return match[1];
  }
  return null;
};

/**
 * Editor overlay JSON → the playback document the scene player draws.
 * Returns null when the file isn't an overlay document.
 */
export const playbackFromOverlayDocument = (
  document: unknown,
): OverlayPlayback | null => {
  if (!document || typeof document !== "object") return null;
  const source = document as Record<string, unknown>;
  if (!Array.isArray(source.shapes)) return null;

  const shapes = source.shapes.flatMap((shape) => {
    if (!shape || typeof shape !== "object") return [];
    const record = shape as OverlayPlaybackShape & { isSelected?: boolean };
    if (typeof record.id !== "string" || typeof record.type !== "string") {
      return [];
    }
    const rest = { ...record };
    delete rest.isSelected;
    return [rest];
  });

  const timeline = (
    source.timeline && typeof source.timeline === "object" ? source.timeline : {}
  ) as Partial<OverlayTimeline>;
  const canvas = (
    source.canvas && typeof source.canvas === "object" ? source.canvas : {}
  ) as { width?: unknown; height?: unknown };

  const width = asNumber(canvas.width, 0);
  const height = asNumber(canvas.height, 0);
  let duration = asNumber(timeline.duration, 5);
  if (duration <= 0) duration = 5;

  const keyframes = Array.isArray(timeline.keyframes)
    ? timeline.keyframes.filter(
        (frame): frame is OverlayKeyframe =>
          Boolean(frame) && typeof frame === "object",
      )
    : [];

  return {
    canvas: {
      width: width > 0 ? width : 1920,
      height: height > 0 ? height : 1080,
    },
    shapes,
    timeline: {
      duration,
      repeat: timeline.repeat === "none" ? "none" : "loop",
      keyframes,
    },
  };
};

export type OverlayConfig = {
  guid: string;
  name: string;
};

export type OverlayShapeType =
  | "rectangle"
  | "circle"
  | "triangle"
  | "ellipse"
  | "text";

export type OverlayShapeAnimation = "none" | "blink" | "typewriter";

export type OverlayPlaybackShape = {
  id: string;
  type: OverlayShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  opacity: number;
  strokeWidth: number;
  strokeColor: string;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: "normal" | "bold";
  textAlign?: "left" | "center" | "right";
  animation?: OverlayShapeAnimation;
  animationDuration?: number;
  /** Seconds to wait before a flash or typewriter pass starts. */
  animationDelayStart?: number;
  /** Seconds to hold after a flash or typewriter pass before it repeats. */
  animationDelayEnd?: number;
  fontAssetId?: string;
};

export type OverlayFontFace = {
  id?: string;
  family: string;
  dataUri: string;
};

export type OverlayKeyframe = {
  id: string;
  time: number;
  shapeId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
};

export type OverlayTimelineRepeat = "loop" | "none";

export type OverlayTimeline = {
  duration: number;
  repeat: OverlayTimelineRepeat;
  keyframes: OverlayKeyframe[];
};

export type OverlayCanvasSize = {
  width: number;
  height: number;
};

/** Shape document bundled into an exported scene so the kiosk can play it. */
export type OverlayPlayback = {
  canvas: OverlayCanvasSize;
  shapes: OverlayPlaybackShape[];
  timeline: OverlayTimeline;
  /** Font files inlined so the kiosk does not fetch them. */
  fonts?: OverlayFontFace[];
};

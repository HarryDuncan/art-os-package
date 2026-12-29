import { useEffect, useState } from "react";
import { sampleOverlayShapes } from "./sampleOverlayPlayback";
import { blinkOpacity, typewriterVisibleText } from "./typewriterText";
import { OverlayPlayback, OverlayPlaybackShape } from "./types";

interface OverlayPlaybackLayerProps {
  playback: OverlayPlayback;
}

const shapeTransform = (shape: OverlayPlaybackShape): string => {
  const centerX = shape.x + shape.width / 2;
  const centerY = shape.y + shape.height / 2;
  return `rotate(${shape.rotation || 0} ${centerX} ${centerY})`;
};

const fontFaceCss = (playback: OverlayPlayback): string =>
  (playback.fonts ?? [])
    .filter((font) => font.family && font.dataUri)
    .map(
      (font) =>
        `@font-face { font-family: "${font.family}"; src: url("${font.dataUri}"); }`,
    )
    .join("\n");

const ShapeGraphic = ({
  shape,
  elapsed,
}: {
  shape: OverlayPlaybackShape;
  elapsed: number;
}) => {
  const centerX = shape.x + shape.width / 2;
  const centerY = shape.y + shape.height / 2;
  const strokeWidth = shape.strokeWidth ?? 1;
  const shared = {
    fill: shape.color || "#3498db",
    stroke: strokeWidth > 0 ? shape.strokeColor || "#000000" : "none",
    strokeWidth,
    opacity: 1,
    transform: shapeTransform(shape),
  };

  if (shape.type === "circle") {
    const radius = Math.min(shape.width, shape.height) / 2;
    return <ellipse cx={centerX} cy={centerY} rx={radius} ry={radius} {...shared} />;
  }

  if (shape.type === "ellipse") {
    return (
      <ellipse
        cx={centerX}
        cy={centerY}
        rx={shape.width / 2}
        ry={shape.height / 2}
        {...shared}
      />
    );
  }

  if (shape.type === "text") {
    const align = shape.textAlign || "center";
    const justify =
      align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";
    return (
      <foreignObject
        x={shape.x}
        y={shape.y}
        width={Math.max(shape.width, 1)}
        height={Math.max(shape.height, 1)}
        transform={shapeTransform(shape)}
      >
        <div
          xmlns="http://www.w3.org/1999/xhtml"
          style={{
            width: "100%",
            height: "100%",
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: justify,
            padding: 8,
            color: shape.color || "#ffffff",
            fontFamily: shape.fontFamily || "Arial, Helvetica, sans-serif",
            fontSize: shape.fontSize || 36,
            fontWeight: shape.fontWeight === "bold" ? 700 : 400,
            textAlign: align,
            lineHeight: 1.2,
            whiteSpace: "pre-wrap",
            overflow: "hidden",
          }}
        >
          {shape.animation === "typewriter"
            ? typewriterVisibleText(
                shape.text || "",
                elapsed,
                shape.animationDuration || 0.12,
                shape.animationDelayStart || 0,
                shape.animationDelayEnd || 0,
              )
            : shape.text || ""}
        </div>
      </foreignObject>
    );
  }

  if (shape.type === "triangle") {
    const points = [
      `${centerX},${shape.y}`,
      `${shape.x},${shape.y + shape.height}`,
      `${shape.x + shape.width},${shape.y + shape.height}`,
    ].join(" ");
    return <polygon points={points} {...shared} />;
  }

  return (
    <rect
      x={shape.x}
      y={shape.y}
      width={shape.width}
      height={shape.height}
      {...shared}
    />
  );
};

export const OverlayPlaybackLayer = ({ playback }: OverlayPlaybackLayerProps) => {
  const [time, setTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const duration = Number(playback.timeline?.duration) || 0;
  const repeat = playback.timeline?.repeat === "none" ? "none" : "loop";
  const keyframes = playback.timeline?.keyframes ?? [];
  const animating = (playback.shapes ?? []).some(
    (shape) => shape.animation === "typewriter" || shape.animation === "blink",
  );

  useEffect(() => {
    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const elapsedSeconds = (now - startedAt) / 1000;
      setElapsed(elapsedSeconds);
      if (repeat === "loop" && duration > 0) {
        setTime(elapsedSeconds % duration);
        frame = requestAnimationFrame(tick);
        return;
      }
      if (duration <= 0 || elapsedSeconds >= duration) {
        setTime(Math.max(duration, 0));
        if (animating) frame = requestAnimationFrame(tick);
        return;
      }
      setTime(elapsedSeconds);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, repeat, animating]);

  const canvas = playback.canvas ?? { width: 1920, height: 1080 };
  const width = canvas.width > 0 ? canvas.width : 1920;
  const height = canvas.height > 0 ? canvas.height : 1080;
  const shapes = sampleOverlayShapes(playback.shapes ?? [], keyframes, time);

  const graphic = (shape: OverlayPlaybackShape) => (
    <g opacity={shape.opacity ?? 1}>
      <g
        opacity={
          shape.animation === "blink"
            ? blinkOpacity(
                elapsed,
                shape.animationDuration || 1,
                shape.animationDelayStart || 0,
                shape.animationDelayEnd || 0,
              )
            : undefined
        }
      >
        <ShapeGraphic shape={shape} elapsed={elapsed} />
      </g>
    </g>
  );

  return (
    <>
    <style>{fontFaceCss(playback)}</style>
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 1000,
        pointerEvents: "none",
      }}
    >
      {shapes.map((shape) => (
        <g key={shape.id}>{graphic(shape)}</g>
      ))}
    </svg>
    </>
  );
};

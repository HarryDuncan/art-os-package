import { memo, useRef } from "react";

import { Asset } from "../../assets/types";
import { FormattedSceneProperties } from "../../config/config.types";

import { RawWebglClearColor } from "../../config/material/shaders/raw-webgl/types";

import { OverlayDisplay } from "../../components/overlays/OverlayDisplay";
import {
  RawWebglRendererScene,
  useRawWebglRenderer,
} from "./raw-webgl/useRawWebglRenderer";

import { packageConsole } from "../../utils/packageConsole";

// Scene node for the `webgl` engine, parallel to `SceneDisplay` for the
// three.js engine. Renders a fullscreen <canvas> and drives the raw-WebGL
// render loop via `useRawWebglRenderer`.
//
// Wrapped in React.memo so context updates higher in the tree don't cause
// this component to re-evaluate its JSX. Re-renders here are pure waste —
// the canvas only needs to mount once and the rAF loop owns the GL state
// for the rest of its lifetime.
export const RawWebglSceneNode = memo(function RawWebglSceneNode({
  scene,
  sceneProperties,
  clearColor,
  overlays = [],
}: {
  scene: RawWebglRendererScene | null;
  sceneProperties?: FormattedSceneProperties | null;
  clearColor?: RawWebglClearColor;
  overlays?: Asset[];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useRawWebglRenderer(canvasRef, scene, clearColor);

  packageConsole.log("sceneProperties", sceneProperties);

  // TODO: Apply remaining scene properties (viewWidth, viewHeight,
  //       backgroundColor, position, zIndex, etc.) - mirroring
  //       `RootContainer.tsx`. Currently the canvas is fullscreen.

  return (
    <>
      {!!scene?.shaderMaterials.length && (
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            display: "block",
            cursor: "none",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <OverlayDisplay overlays={overlays} />
      </div>
    </>
  );
});

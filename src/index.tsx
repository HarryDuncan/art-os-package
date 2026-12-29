import { useAssets } from "./assets/useAssets";
import { useFetchConfig } from "./config/useFetchConfig";
import { useSceneData } from "./config/useSceneData";
import { useKeyListener } from "./interaction/hooks/useKeyListener";
import { dispatchInteractionEvent } from "./interaction/interactionEvents";
import SceneNode from "./node/scene-node/SceneNode";
import { InteractiveScene } from "./components/interactive-scene/InteractiveScene";
import { useSceneFunctions } from "./hooks/useSceneFunctions";

export { useAssets };
export { useFetchConfig };
export { useSceneData };
export { useSceneFunctions };
export { SceneNode };
export { dispatchInteractionEvent };
export { useKeyListener };
export { InteractiveScene };
export { StatusToolbar, useStatusToolbar } from "./components/status-toolbar";

export {
  log,
  logWarn,
  logError,
  logInfo,
  logDebug,
  logger,
} from "./utils/logger";
export type { LogEntry, LogLevel } from "./utils/logger";

export {
  packageConsole,
} from "./utils/packageConsole";
export {
  setDebugLogging,
  isDebugLoggingEnabled,
  isLocalhost,
} from "./utils/debugLogging";

export * from "./thread";
export * from "./exports/schema";
export * from "./exports/consts";
export * from "./exports/types";
export { sampleOverlayShapes } from "./components/overlays/sampleOverlayPlayback";
export {
  typewriterVisibleText,
  blinkOpacity,
  fontFamilyForAsset,
} from "./components/overlays/typewriterText";
export * from "./exports/functions";

export * from "./types";
export * from "./consts";
export * from "./peripheral/types";
export * from "./peripheral/consts";
export {
  onPeripheralTrigger,
  registerPeripheralContext,
  deregisterPeripheralContext,
} from "./peripheral/onPeripheralTrigger";

export {
  onCameraPeripheralTrigger,
  registerCameraPeripheralContext,
  deregisterCameraPeripheralContext,
} from "./peripheral/onCameraPeripheralTrigger";

export { externalUpdate } from "./peripheral/externalUpdate";
export type { ExternalUpdateSelector } from "./peripheral/externalUpdate";

export {
  registerParameterControlContext,
  deregisterParameterControlContext,
  setMaterialUniforms,
  setMeshTransform,
  setCameraParams,
  getParameterControlSnapshot,
  getMeshEditDeltas,
  resetMeshEdits,
  setLightUniformSelectable,
  isLightUniformSelectable,
  setMeshPositionSelectable,
  isMeshPositionSelectable,
  setTimelineConfig,
  getTimelineConfig,
  setTimelinePlaybackPaused,
  setCameraTimelineActiveItem,
  setCameraTimelineGizmosVisible,
  setCameraTimelineChangeListener,
  updateCameraTimelineItem,
  setCameraTimelinePoint,
  getCameraTimelineSnapshot,
  createDefaultCameraTimelineItem,
  playCameraTimelines,
  TIMELINE_PLAYBACK_EVENT,
  TIMELINE_ITEM_TYPES,
  TIMELINE_EASING,
  TIMELINE_REPEAT,
} from "./parameter-control";
export type {
  ParameterControlSelector,
  Vec3Params,
  MeshTransformParams,
  CameraParams,
  UniformSnapshot,
  MeshSnapshot,
  MaterialSnapshot,
  CameraSnapshot,
  MeshEditDelta,
  ParameterControlSnapshot,
  TimelineConfig,
  TimelineItem,
  CameraTimelineItem,
  TimelineEasing,
  TimelineRepeat,
  CameraTimelinePointKey,
  CameraTimelineSnapshot,
} from "./parameter-control";

export {
  registerJsModelCanvas,
  unregisterJsModelCanvas,
} from "./consts/jsModelCanvasRegistry";

export {
  setJsModelUniform,
  clearJsModelUniform,
  clearAllJsModelUniforms,
} from "./consts/jsModelUniformRegistry";

export { getWindowScreenType } from "./compat/window-state/screen-type/getWindowScreenType";

export {
  getResolvedSceneDimensions,
  parseViewDimension,
  parseViewSize,
  resolveViewDimensionToPx,
} from "./utils/scene-properties";
export type {
  ParsedViewDimension,
  ParsedViewSize,
} from "./utils/scene-properties/parseViewDimension";

export {
  sceneConfigMiddleware,
  migrateSceneConfig,
  migrateV0ToV1Background,
  migrateV1ToV2ViewUnits,
  SCENE_CONFIG_MIGRATIONS,
  SCENE_CONFIG_VERSIONS,
  CURRENT_SCENE_CONFIG_VERSION,
} from "./config/scene-migrations";
export { validateSceneConfig } from "./config/validateSceneConfig";
export type { SceneConfigValidation } from "./config/validateSceneConfig";
export type {
  SceneConfigMigration,
  SceneConfigVersion,
} from "./config/scene-migrations";

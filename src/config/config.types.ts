import { MaterialConfig } from "./material/types";
import { InteractionConfig } from "../interaction/types";
import { Asset } from "../assets/types";
import { GeometryConfig } from "../assets/geometry/geometry.types";
import { CameraConfig } from "./three-js/use-camera/camera.types";
import { ScreenType } from "../compat/window-state/types";
import {
  Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  Texture,
} from "three";
import { RendererParams } from "../hooks/use-three-js/renderer/renderer.types";
import { Position3d } from "../types/position.types";
import { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  ComponentProps,
  SceneElementType,
} from "./components/threeJsComponents.types";
import { CustomGeometryConfig, DetailedPlaneConfig } from "./mesh/types";
import { RaycasterConfig } from "../types/three.types";
import { OverlayConfig } from "../components/overlays/types";
import { InterNodeMap } from "../types";
import { PeripheralInteraction, PeripheralOutput } from "../peripheral/types";
import { TimelineConfig } from "./timeline/timeline.types";

export type BaseConfig = {
  guid: string;
  title: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type PeripheralConfig = BaseConfig & {
  interactions: PeripheralInteraction[];
  outputForMaterials?: Record<string, PeripheralOutput>;
  outputForCamera?: unknown;
};

/** Saved audio-interaction preset; graph edges populate outputForMaterials per material. */
export type AudioInteractionConfig = BaseConfig & {
  outputForMaterials?: Record<string, Record<string, InterNodeMap>>;
};

export const INSTANCE_AXIS_DISTRIBUTIONS = {
  EQUIDISTANT: "equidistant",
  RANDOM: "random",
  NONE: "none",
} as const;

export type InstanceAxisDistribution =
  (typeof INSTANCE_AXIS_DISTRIBUTIONS)[keyof typeof INSTANCE_AXIS_DISTRIBUTIONS];

export type AxisDistribution = {
  x: InstanceAxisDistribution;
  y: InstanceAxisDistribution;
  z: InstanceAxisDistribution;
};

export const DEFAULT_AXIS_DISTRIBUTION: AxisDistribution = {
  x: INSTANCE_AXIS_DISTRIBUTIONS.EQUIDISTANT,
  y: INSTANCE_AXIS_DISTRIBUTIONS.NONE,
  z: INSTANCE_AXIS_DISTRIBUTIONS.NONE,
};

export type MultipleInstanceConfig = {
  instanceCount: number;
  boundingBoxConfig: {
    width: number;
    height: number;
    depth: number;
    center: Partial<Position3d>;
  };
  axisDistribution?: AxisDistribution;
  randomRotation?: boolean;
};

export type SceneComponentConfig = {
  id: string;
  componentType: SceneElementType;
  componentProps: ComponentProps;
  materialId?: string;
};

export type MeshConfig = {
  id: string;
  guid: string;
  name?: string;
  meshType: string;
  materialId?: string;
  /** When true, the mesh is kept in the scene config and skipped at render time. */
  disabled?: boolean;
  rotation?: Partial<Position3d>;
  position?: Partial<Position3d>;
  multipleInstanceConfig?: MultipleInstanceConfig;
  geometryConfig?: GeometryConfig;
  groupId?: string;
  customGeometryConfig?: CustomGeometryConfig;
};

export interface MeshGeometryConfig {
  rotation?: Partial<Position3d>;
  position?: Partial<Position3d>;
  scale?: number;
  assetId?: string;
  geometryType?: string;
}
export type MeshScreenAdjustmentConfig = Partial<
  Record<ScreenType, MeshGeometryConfig>
>;
export type MeshSubMeshConfig = {
  id: string;
  name: string;
  materialId?: string;
};

export type MeshComponentConfig = MeshConfig & {
  geometryType?: string;
  assetId?: string;
  screenSizeAdjustment?: MeshScreenAdjustmentConfig;
  centerGeometryToOrigin?: boolean;
  /** Present when this mesh config is a GLTF/GLB group. */
  subMeshes?: MeshSubMeshConfig[];
};

export type ControlConfig = {
  target: Position3d;
  autoRotate: boolean;
  autoRotateSpeed: number;
  dampingFactor: number;
  enabled: boolean;
  enableDamping: boolean;
  enablePan: boolean;
  enableRotate: boolean;
  enableZoom: boolean;
  keyPanSpeed: number;
  keys: {
    LEFT: string;
    UP: string;
    RIGHT: string;
    BOTTOM: string;
  };
  maxAzimuthAngle: number;
  maxDistance: number;
  maxPolarAngle: number;
  maxZoom: number;
  minAzimuthAngle: number;
  minDistance: number;
  minPolarAngle: number;
  minZoom: number;
  mouseButtons: {
    LEFT: number;
    MIDDLE: number;
    RIGHT: number;
  };
  rotateSpeed: number;
  screenSpacePanning: boolean;
  touches: {
    ONE: number;
    TWO: number;
  };
};

export type ThreeJSConfig = {
  camera?: CameraConfig;
  controls?: ControlConfig;
  raycaster?: RaycasterConfig;
};

export type SceneBackgroundColor = { type: "color"; color: string };

export type SceneBackground = SceneBackgroundColor;

export type ResolvedSceneBackground = SceneBackgroundColor;

export type ScenePropertiesConfig = {
  viewWidth?: string;
  viewHeight?: string;
  background?: SceneBackground;
  /** @deprecated use sceneProperties.background */
  backgroundColor?: string;
  /** @deprecated use sceneProperties.background */
  backgroundUrl?: string;
  position?: string;
};

export type TransformValueConfig = {
  guid: string;
  value: unknown;
  type: string;
  relationship?: string;
};

export type MeshTransformConfig = {
  guid: string;
  transformedMeshIds: string[];
  values: Record<string, TransformValueConfig>;
  outputMapping: Record<string, InterNodeMap>;
  inputMapping: Record<string, InterNodeMap>;
};

export type ScreenSizeAdjustmentConfig = {
  screenType: ScreenType;
  meshComponentConfigs?: Partial<MeshComponentConfig>[];
  threeJsConfig: Partial<ThreeJSConfig>;
};

/**
 * A plane mesh rendered by the `webgl` engine. A `MeshComponentConfig`
 * narrowed to the fields the raw-WebGL runtime reads; any extra fields are
 * ignored by it but kept for the three.js engine.
 */
export type RawWebglPlaneMeshConfig = Pick<
  MeshComponentConfig,
  | "guid"
  | "id"
  | "name"
  | "materialId"
  | "position"
  | "rotation"
  | "centerGeometryToOrigin"
  | "disabled"
> & {
  /** `MESH_TYPES.MESH` (solid, triangles) or `MESH_TYPES.POINTS`. */
  meshType: string;
  /** `CUSTOM_BUFFER_GEOMETRY_TYPES.SIMPLE_PLANE` or `DETAILED_PLANE`. */
  geometryType: string;
  /** Simple plane: size in world units. Detailed plane: vertices per axis. */
  customGeometryConfig: DetailedPlaneConfig;
  geometryConfig?: Partial<GeometryConfig>;
};

export type RawWebglConfig = {
  /** @deprecated legacy fullscreen plane only; use plane `meshComponentConfigs`. */
  planeGeometryConfig: {
    xSegments: number;
    ySegments: number;
  };
  /** @deprecated legacy fullscreen plane only; use `meshType` per mesh. */
  drawMode: "TRIANGLES" | "POINTS";
  blending: {
    transparent: boolean;
    blendSrc: number;
    blendDst: number;
  };
  depthTest: boolean;
  clearColor: [number, number, number, number];
};
export type SceneConfig = {
  id: string;
  /** Schema version; missing means legacy (0). */
  configVersion?: number;
  engine?: string;
  title?: string;
  assetPath?: string;
  description?: string;
  rawWebglConfig?: RawWebglConfig;
  cameraConfig?: CameraConfig;
  controlsConfig?: Partial<ControlConfig>;
  assets?: Asset[];
  meshComponentConfigs: MeshComponentConfig[];
  peripheralInteractions: PeripheralConfig[];
  /** Optional; material graph audio-interaction nodes persist here. */
  audioInteractionConfigs?: AudioInteractionConfig[];
  meshTransforms?: MeshTransformConfig[];
  sceneMaterialConfigs: MaterialConfig[];
  sceneComponentConfigs?: SceneComponentConfig[];
  interactionConfigs?: InteractionConfig[];
  sceneProperties: SceneProperties;
  screenSizeAdjustments?: ScreenSizeAdjustmentConfig[];
  overlayConfig?: OverlayConfig[];
  /** Optional scene timelines (camera animations, etc.). */
  timeline?: TimelineConfig;
};

export type SceneProperties = {
  sceneId?: string;
  position: string;
  viewWidth: string;
  viewHeight: string;
  background: SceneBackground;
  /** Runtime Three.js texture; not persisted in scene config JSON. */
  backgroundTexture?: Texture;
  /** @deprecated migrated to background */
  backgroundColor?: string;
  /** @deprecated migrated to background */
  backgroundUrl?: string;
  /** @deprecated migrated to background */
  videoBackground?: string;
  fixed?: boolean;
  cursor?: string;
  zIndex?: number;
};

/** Scene properties after background is normalized for runtime. */
export type FormattedSceneProperties = Omit<
  SceneProperties,
  "background"
> & {
  background: ResolvedSceneBackground;
};

export type ThreeJsParams = {
  camera: PerspectiveCamera | OrthographicCamera;
  renderer?: RendererParams;
  controls?: Partial<ControlConfig>;
};

export type SceneData = {
  controlsConfig: Partial<ControlConfig>;
  meshes: Object3D[] | GLTF[];
  // sceneComponents: Object3D[];
  overlays: Asset[];

  sceneProperties: FormattedSceneProperties;
  postEffects: unknown[];
};

export type { GeometryConfig };

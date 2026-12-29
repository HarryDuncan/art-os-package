import { MESH_TYPES } from "../../../mesh/consts";
import { DEFAULT_BLENDING } from "../blending-options/consts";
import { MATERIAL_TYPES } from "../consts";

export const MATERIAL_MESH_TYPES = {
  MESH: MESH_TYPES.MESH,
  POINTS: MESH_TYPES.POINTS,
} as const;

export type MaterialMeshType =
  (typeof MATERIAL_MESH_TYPES)[keyof typeof MATERIAL_MESH_TYPES];

export const DEFAULT_MATERIAL_MESH_TYPE = MATERIAL_MESH_TYPES.MESH;

export const getMaterialMeshType = (
  material?: { meshType?: string } | null,
): MaterialMeshType =>
  material?.meshType === MATERIAL_MESH_TYPES.POINTS
    ? MATERIAL_MESH_TYPES.POINTS
    : DEFAULT_MATERIAL_MESH_TYPE;

export const materialMatchesMeshType = (
  material: { meshType?: string } | null | undefined,
  meshType?: string,
): boolean => {
  if (meshType === MATERIAL_MESH_TYPES.POINTS) {
    return getMaterialMeshType(material) === MATERIAL_MESH_TYPES.POINTS;
  }
  if (meshType === MATERIAL_MESH_TYPES.MESH) {
    return getMaterialMeshType(material) === MATERIAL_MESH_TYPES.MESH;
  }
  return true;
};

export const DEFAULT_MATERIAL_GENERATED_SHADER = {
  id: "default-material",
  materialType: MATERIAL_TYPES.BUILT_SHADER,
  meshType: DEFAULT_MATERIAL_MESH_TYPE,
  shaderEffectConfigs: [],
  operatorConfigs: [],
  parameterConfigs: [],
  blendingConfig: DEFAULT_BLENDING,
};

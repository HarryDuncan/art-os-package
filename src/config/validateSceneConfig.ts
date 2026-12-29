import { CUSTOM_BUFFER_GEOMETRY_TYPES } from "./mesh/consts";
import { MeshComponentConfig, SceneConfig } from "./config.types";

export type SceneConfigValidation = {
  isValid: boolean;
  invalidMeshGuids: string[];
};

const EMPTY_GEOMETRY = CUSTOM_BUFFER_GEOMETRY_TYPES.EMPTY;

const hasSelectedGeometry = (mesh: MeshComponentConfig): boolean => {
  const geometryType = mesh.geometryType?.trim();
  if (geometryType && geometryType !== EMPTY_GEOMETRY) {
    return true;
  }

  const assetId = mesh.assetId?.trim();
  return Boolean(assetId && assetId !== EMPTY_GEOMETRY);
};

const hasAssignedMaterial = (mesh: MeshComponentConfig): boolean =>
  Boolean(mesh.materialId?.trim());

/**
 * Checks that every enabled mesh has a geometry selected and a material assigned.
 * Disabled meshes are ignored.
 */
export const validateSceneConfig = (
  sceneConfig: SceneConfig | null | undefined,
): SceneConfigValidation => {
  const meshes = sceneConfig?.meshComponentConfigs ?? [];
  const invalidMeshGuids = meshes
    .filter((mesh) => !mesh.disabled)
    .filter((mesh) => !hasSelectedGeometry(mesh) || !hasAssignedMaterial(mesh))
    .map((mesh) => mesh.guid);

  return {
    isValid: invalidMeshGuids.length === 0,
    invalidMeshGuids,
  };
};

import { Asset } from "../../../assets/types";
import { FormattedGeometry } from "../../../assets/geometry/geometry.types";
import { MeshComponentConfig } from "../../config.types";
import {
  formatPositionFromConfig,
  formatRotationFromConfig,
} from "../../../utils/three-dimension-space/formatFromConfig";
import { MESH_TYPES } from "../consts";
import { packageConsole } from "../../../utils/packageConsole";
import { collectGltfMeshNodes, isMeshGroup } from "./collectGltfMeshes";
import { getGroupScene } from "./getGroupScene";

const resolveSubMeshMaterialId = (
  meshConfig: MeshComponentConfig,
  geometryId: string,
  name: string,
  meshName: string,
) => {
  const subMesh =
    meshConfig.subMeshes?.find((item) => item.id === geometryId) ||
    meshConfig.subMeshes?.find(
      (item) => item.name === name || item.name === meshName,
    );
  return subMesh?.materialId || meshConfig.materialId;
};

export const formatGltfGeometry = (
  loadedAssets: Asset[],
  groupConfigs: MeshComponentConfig[],
): FormattedGeometry[] =>
  groupConfigs.flatMap((meshConfig) => {
    if (!isMeshGroup(meshConfig) || !meshConfig.assetId) {
      return [];
    }

    const asset = loadedAssets.find((item) => item.guid === meshConfig.assetId);
    if (!asset) {
      packageConsole.warn(
        `no asset found for mesh group ${meshConfig.guid}`,
      );
      return [];
    }

    const sourceScene = getGroupScene(asset);
    if (!sourceScene) {
      packageConsole.warn(
        `no GLTF scene found for mesh group ${meshConfig.guid}`,
      );
      return [];
    }

    const position = formatPositionFromConfig(meshConfig);
    const rotation = formatRotationFromConfig(meshConfig);

    return collectGltfMeshNodes(sourceScene).flatMap(({ id, name, mesh }) => {
      if (!mesh.geometry) {
        return [];
      }

      return {
        meshId: meshConfig.guid,
        geometryId: id,
        materialId: resolveSubMeshMaterialId(
          meshConfig,
          id,
          name,
          mesh.name,
        ),
        geometry: mesh.geometry.clone(),
        assetId: meshConfig.assetId,
        meshType: meshConfig.meshType ?? MESH_TYPES.MESH,
        position,
        rotation,
        groupId: meshConfig.groupId,
      } as FormattedGeometry;
    });
  });

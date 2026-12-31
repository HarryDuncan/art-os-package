import { Group, Material, MeshPhongMaterial } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { Asset } from "../../../assets/types";
import { FormattedGeometry } from "../../../assets/geometry/geometry.types";
import { MeshComponentConfig } from "../../config.types";
import {
  formatPositionFromConfig,
  formatRotationFromConfig,
} from "../../../utils/three-dimension-space/formatFromConfig";
import { packageConsole } from "../../../utils/packageConsole";
import { collectGltfMeshNodes, isMeshGroup } from "./collectGltfMeshes";
import { getGroupScene } from "./getGroupScene";

const FALLBACK_MATERIAL = () =>
  new MeshPhongMaterial({
    specular: 0x111111,
    shininess: 250,
  });

const resolveMaterial = (
  materials: Material[],
  materialId: string | undefined,
  meshGuid: string,
): Material => {
  if (materialId) {
    const selected = materials.find(
      (material) => String(material.name) === String(materialId),
    );
    if (selected) {
      return selected;
    }
    packageConsole.warn(
      `Could not assign ${materialId} material to mesh group:${meshGuid}`,
    );
  } else {
    packageConsole.warn(
      `Could not assign material to mesh group:${meshGuid}`,
    );
  }

  return FALLBACK_MATERIAL();
};

export const setUpMeshGroups = (
  assets: Asset[],
  groupConfigs: MeshComponentConfig[] = [],
  materials: Material[] = [],
  transformedGeometries: FormattedGeometry[] = [],
): Group[] => {
  // Instances share a mesh guid. Take each transformed geometry once, in the
  // same order the groups are built, so every copy keeps its own attributes.
  const unusedGeometries = [...transformedGeometries];

  return groupConfigs.flatMap((meshConfig) => {
    if (!isMeshGroup(meshConfig) || !meshConfig.assetId) {
      return [];
    }

    const asset = assets.find((item) => item.guid === meshConfig.assetId);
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

    const group = clone(sourceScene) as Group;
    const position = formatPositionFromConfig(meshConfig);
    const rotation = formatRotationFromConfig(meshConfig);
    const scale = meshConfig.geometryConfig?.scale ?? 1;

    group.position.copy(position);
    group.rotation.set(rotation.x, rotation.y, rotation.z);
    group.scale.setScalar(scale);
    group.name = meshConfig.guid;
    group.userData.configName = meshConfig.name ?? meshConfig.guid;
    (group as Group & { groupId?: string }).groupId = meshConfig.groupId;

    const subMeshConfigs = new Map(
      meshConfig.subMeshes.map((subMesh) => [subMesh.id, subMesh]),
    );

    collectGltfMeshNodes(group).forEach(({ id, name, mesh }) => {
      const subMesh =
        subMeshConfigs.get(id) ||
        meshConfig.subMeshes.find(
          (item) => item.name === name || item.name === mesh.name,
        );
      const materialId = subMesh?.materialId || meshConfig.materialId;
      mesh.material = resolveMaterial(materials, materialId, meshConfig.guid);
      mesh.frustumCulled = false;
      mesh.userData.configName = subMesh?.name || mesh.name;
      mesh.userData.subMeshId = id;

      const transformedIndex = unusedGeometries.findIndex(
        (geometry) =>
          geometry.meshId === meshConfig.guid && geometry.geometryId === id,
      );
      if (transformedIndex >= 0) {
        const [transformedGeometry] = unusedGeometries.splice(
          transformedIndex,
          1,
        );
        mesh.geometry = transformedGeometry.geometry;
      }
    });

    return [group];
  });
};

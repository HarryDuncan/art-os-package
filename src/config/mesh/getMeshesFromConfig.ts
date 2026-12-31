import { Material, Object3D } from "three";
import { formatGeometry } from "./geometry/formatGeometry";
import { addMaterials } from "./mesh-materials/addMaterials";
import { setUpMeshes } from "./mesh-setup/setUpMeshes";
import { Asset } from "../../assets/types";
import { SceneConfig } from "../config.types";
import { applyMeshTransforms } from "./mesh-transforms/applyMeshTransforms";
import { setUpInstancedMeshes } from "./mesh-intancing/setUpInstancedMeshes";
import { isMeshGroup } from "./advanced-mesh/collectGltfMeshes";
import { formatGltfGeometry } from "./advanced-mesh/formatGltfGeometry";
import { setUpMeshGroups } from "./advanced-mesh/setUpMeshGroups";
import { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export const getMeshesFromConfig = (
  assets: Asset[],
  materials: Material[],
  config: SceneConfig,
): Object3D[] | GLTF[] => {
  const { meshComponentConfigs, meshTransforms } = config;
  const enabledMeshComponentConfigs =
    meshComponentConfigs?.filter((meshConfig) => !meshConfig.disabled) ?? [];
  const groupConfigs = enabledMeshComponentConfigs.filter((meshConfig) =>
    isMeshGroup(meshConfig),
  );
  const meshConfigs = enabledMeshComponentConfigs.filter(
    (meshConfig) =>
      !meshConfig.multipleInstanceConfig && !isMeshGroup(meshConfig),
  );
  const multipleMeshConfigs = setUpInstancedMeshes(
    enabledMeshComponentConfigs.filter(
      (meshConfig) => !isMeshGroup(meshConfig),
    ),
  );
  const allMeshes = [...meshConfigs, ...multipleMeshConfigs];
  const formattedGeometry = [
    ...formatGeometry(assets, allMeshes),
    ...formatGltfGeometry(assets, groupConfigs),
  ];
  console.error(formattedGeometry);
  const transformedGeometry = applyMeshTransforms(
    meshTransforms ?? [],
    formattedGeometry,
    assets,
    enabledMeshComponentConfigs,
  );
  const regularGeometry = transformedGeometry.filter(
    (geometry) => !geometry.geometryId,
  );
  const gltfGeometry = transformedGeometry.filter(
    (geometry) => !!geometry.geometryId,
  );

  const geometriesWithMaterials = addMaterials(
    regularGeometry,
    materials,
    allMeshes,
  );

  const meshes = setUpMeshes(geometriesWithMaterials);
  const groups = setUpMeshGroups(assets, groupConfigs, materials, gltfGeometry);

  return [...meshes, ...groups] as Object3D[];
};

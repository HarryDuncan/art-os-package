import { Material, Object3D } from "three";
import { formatGeometry } from "./geometry/formatGeometry";
import { addMaterials } from "./mesh-materials/addMaterials";
import { setUpMeshes } from "./mesh-setup/setUpMeshes";
import { Asset } from "../../assets/types";
import { SceneConfig } from "../config.types";
import { applyMeshTransforms } from "./mesh-transforms/applyMeshTransforms";
import { setUpInstancedMeshes } from "./mesh-intancing/setUpInstancedMeshes";
// import { setUpAdvancedMeshes } from "./advanced-mesh/setUpAdvancedMeshes";
import { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export const getMeshesFromConfig = (
  assets: Asset[],
  materials: Material[],
  config: SceneConfig
): Object3D[] | GLTF[] => {
  const { meshComponentConfigs, meshTransforms } = config; //advancedMeshConfigs,
  const enabledMeshComponentConfigs =
    meshComponentConfigs?.filter((meshConfig) => !meshConfig.disabled) ?? [];
  const meshConfigs = enabledMeshComponentConfigs.filter(
    (meshConfig) => !meshConfig.multipleInstanceConfig
  );
  // const randomizedMeshes = setUpRandomizedMeshConfigs(meshComponentConfigs);
  const multipleMeshConfigs = setUpInstancedMeshes(enabledMeshComponentConfigs);
  const allMeshes = [
    ...meshConfigs,
    //   ...randomizedMeshes,
    ...multipleMeshConfigs,
  ];
  const formattedGeometry = formatGeometry(assets, allMeshes);

  const transformedGeometry = applyMeshTransforms(
    meshTransforms ?? [],
    formattedGeometry,
    assets,
    enabledMeshComponentConfigs
  );

  const geometriesWithMaterials = addMaterials(
    transformedGeometry,
    materials,
    allMeshes
  );

  const meshes = setUpMeshes(geometriesWithMaterials);

  // const advancedMeshes = setUpAdvancedMeshes(
  //   assets,
  //   advancedMeshConfigs,
  //   materials,
  //   meshTransforms,
  //   attributeConfigs
  // ) as unknown as GLTF[];

  return [...meshes] as Object3D[];
};

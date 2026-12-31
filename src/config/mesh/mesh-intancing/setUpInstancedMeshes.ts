import { MeshComponentConfig } from "../../config.types";
import { createBoundingBox } from "../../../utils/three-dimension-space/createBoundingBox";
import { getRandomRotationAsDegrees } from "../../../utils/getRandomRotation";
import { getInstanceCoordinates } from "./getInstanceCoordinates";

export const setUpInstancedMeshes = (
  meshComponentConfigs: MeshComponentConfig[]
): MeshComponentConfig[] => {
  if (!meshComponentConfigs) {
    return [];
  }

  const multiMeshes = meshComponentConfigs.flatMap((meshConfig) => {
    return meshConfig.multipleInstanceConfig ? meshConfig : [];
  });

  return multiMeshes.flatMap((meshConfig) => {
    return setUpMulti(meshConfig);
  });
};

const setUpMulti = (meshConfig: MeshComponentConfig) => {
  const { multipleInstanceConfig } = meshConfig;
  if (!multipleInstanceConfig) {
    return [];
  }
  const { instanceCount, boundingBoxConfig, axisDistribution } =
    multipleInstanceConfig;
  const boundingBox = createBoundingBox(boundingBoxConfig);
  const spreadCoordinates = getInstanceCoordinates(
    instanceCount,
    boundingBox,
    axisDistribution,
  );
  const formattedMeshConfig = spreadCoordinates.map((coordinate, index) => {
    const meshRotation = multipleInstanceConfig?.randomRotation
      ? getRandomRotationAsDegrees()
      : meshConfig.rotation;

    return {
      ...meshConfig,
      id: `${meshConfig.guid}-${index}`,
      position: coordinate,
      rotation: meshRotation,
    };
  });
  return formattedMeshConfig;
};

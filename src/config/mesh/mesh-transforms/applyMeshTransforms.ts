import { MeshComponentConfig, MeshTransformConfig } from "../../config.types";
import { FormattedGeometry } from "../../../assets/geometry/geometry.types";
import { formatMeshTransforms } from "./formatMeshTransforms";
import { Asset } from "../../../assets/types";
import { setAttributes } from "./setAttributes";
import { packageConsole } from "../../../utils/packageConsole";
import {
  createMeshTransformTargetId,
  parseMeshTransformTargetId,
} from "./meshTransformIds";

const geometryTargetId = (geometry: FormattedGeometry) =>
  createMeshTransformTargetId(geometry.meshId ?? "", geometry.geometryId);

const geometryMatchesTarget = (
  geometry: FormattedGeometry,
  targetId: string,
) => {
  const { meshId, geometryId } = parseMeshTransformTargetId(targetId);
  if (geometryId) {
    return geometry.meshId === meshId && geometry.geometryId === geometryId;
  }
  return geometry.meshId === meshId && !geometry.geometryId;
};

export const applyMeshTransforms = (
  meshTransforms: MeshTransformConfig[] | undefined,
  formattedGeometries: FormattedGeometry[],
  assets: Asset[],
  meshComponentConfigs: MeshComponentConfig[],
): FormattedGeometry[] => {
  if (!meshTransforms || !meshTransforms.length) return formattedGeometries;

  const formattedMeshTransforms = formatMeshTransforms(
    meshTransforms,
    assets,
    meshComponentConfigs,
  );
  console.error(formattedMeshTransforms);
  return formattedMeshTransforms.reduce((geometries, transform) => {
    const { values, transformedMeshIds } = transform;
    const transformedMeshes = getTransformedMeshes(
      geometries,
      transformedMeshIds,
    );
    if (!transformedMeshes.length) {
      packageConsole.warn(
        `No transformed meshes - check transform config ${transformedMeshIds}`,
      );
      return geometries;
    }

    const updatedById = new Map(
      transformedMeshes.map((formattedGeometry) => {
        const geometry = setAttributes(
          formattedGeometry.geometry,
          values ?? {},
        );
        return [
          geometryTargetId(formattedGeometry),
          { ...formattedGeometry, geometry },
        ] as const;
      }),
    );

    return geometries.map(
      (geometry) => updatedById.get(geometryTargetId(geometry)) ?? geometry,
    );
  }, formattedGeometries);
};

const getTransformedMeshes = (
  formattedGeometries: FormattedGeometry[],
  transformedMeshIds: string[],
) =>
  formattedGeometries
    .filter((geometry) =>
      transformedMeshIds.some((targetId) =>
        geometryMatchesTarget(geometry, targetId),
      ),
    )
    .sort((a, b) => {
      const indexA = transformedMeshIds.findIndex((targetId) =>
        geometryMatchesTarget(a, targetId),
      );
      const indexB = transformedMeshIds.findIndex((targetId) =>
        geometryMatchesTarget(b, targetId),
      );
      return indexA - indexB;
    });

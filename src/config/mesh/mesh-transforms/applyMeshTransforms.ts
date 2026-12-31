import { MeshComponentConfig, MeshTransformConfig } from "../../config.types";
import { FormattedGeometry } from "../../../assets/geometry/geometry.types";
import { formatMeshTransforms } from "./formatMeshTransforms";
import { Asset } from "../../../assets/types";
import { setAttributes } from "./setAttributes";
import { packageConsole } from "../../../utils/packageConsole";
import { parseMeshTransformTargetId } from "./meshTransformIds";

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

    // Each copy is transformed on its own. Instances share a mesh id, so
    // matching by that id would collapse them onto one position.
    const transformed = new Set(transformedMeshes);
    return geometries.map((formattedGeometry) => {
      if (!transformed.has(formattedGeometry)) {
        return formattedGeometry;
      }
      return {
        ...formattedGeometry,
        geometry: setAttributes(formattedGeometry.geometry, values ?? {}),
      };
    });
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

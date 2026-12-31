export const MESH_TRANSFORM_ID_SEPARATOR = "::";

export const createMeshTransformTargetId = (
  meshId: string,
  geometryId?: string,
) => (geometryId ? `${meshId}${MESH_TRANSFORM_ID_SEPARATOR}${geometryId}` : meshId);

export const parseMeshTransformTargetId = (id: string) => {
  const separatorIndex = id.indexOf(MESH_TRANSFORM_ID_SEPARATOR);
  if (separatorIndex === -1) {
    return { meshId: id };
  }
  return {
    meshId: id.slice(0, separatorIndex),
    geometryId: id.slice(separatorIndex + MESH_TRANSFORM_ID_SEPARATOR.length),
  };
};

export const meshTransformIdTargetsMesh = (id: string, meshGuid: string) => {
  const { meshId } = parseMeshTransformTargetId(id);
  return meshId === meshGuid;
};

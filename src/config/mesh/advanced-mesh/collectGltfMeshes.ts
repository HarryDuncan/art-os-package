import { Mesh, Object3D } from "three";
import { MeshComponentConfig, MeshSubMeshConfig } from "../../config.types";

export type CollectedGltfMesh = MeshSubMeshConfig & {
  mesh: Mesh;
};

export const isMeshGroup = (
  mesh?: MeshComponentConfig | null,
): mesh is MeshComponentConfig & { subMeshes: MeshSubMeshConfig[] } =>
  Array.isArray(mesh?.subMeshes);

const walkMeshes = (
  node: Object3D,
  path: string,
  found: { mesh: Mesh; path: string }[],
) => {
  if ((node as Mesh).isMesh) {
    found.push({ mesh: node as Mesh, path });
  }

  node.children.forEach((child, index) => {
    walkMeshes(child, `${path}/${index}`, found);
  });
};

export const collectGltfMeshNodes = (scene: Object3D): CollectedGltfMesh[] => {
  const found: { mesh: Mesh; path: string }[] = [];
  walkMeshes(scene, "0", found);

  const nameCounts = new Map<string, number>();
  found.forEach(({ mesh }) => {
    const name = mesh.name?.trim();
    if (!name) return;
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
  });

  return found.map(({ mesh, path }, index) => {
    const trimmedName = mesh.name?.trim();
    const name = trimmedName || `Mesh ${index + 1}`;
    const uniqueName = Boolean(trimmedName) && nameCounts.get(trimmedName) === 1;

    return {
      id: uniqueName ? trimmedName : path,
      name,
      mesh,
    };
  });
};

export const collectGltfMeshes = (scene: Object3D): MeshSubMeshConfig[] =>
  collectGltfMeshNodes(scene).map(({ id, name }) => ({ id, name }));

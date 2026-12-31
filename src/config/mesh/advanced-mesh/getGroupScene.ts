import { Object3D } from "three";
import { Asset } from "../../../assets/types";

export const getGroupScene = (asset: Asset): Object3D | null => {
  const data = asset.data;
  if (!data) return null;

  if ((data as Object3D).isObject3D) {
    return data as Object3D;
  }

  const gltfScene = (data as { scene?: Object3D }).scene;
  if (gltfScene?.isObject3D) {
    return gltfScene;
  }

  return null;
};

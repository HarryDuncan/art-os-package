import { Material, Object3D } from "three";
import { InteractiveScene } from "../components/interactive-scene/InteractiveScene";

const getMaterials = (object: Object3D): Material[] => {
  const material = (object as Object3D & { material?: Material | Material[] })
    .material;
  if (!material) return [];
  return Array.isArray(material) ? material : [material];
};

const setMaterialTime = (material: Material, time: number) => {
  const uniforms = (
    material as Material & { uniforms?: { uTime?: { value: number } } }
  ).uniforms;
  if (uniforms?.uTime) {
    uniforms.uTime.value = time;
  }
};

export const updateUTime = (scene: InteractiveScene) => {
  const time = scene.clock?.getElapsedTime() ?? 0;
  const seen = new Set<Material>();

  scene.traverse((child) => {
    getMaterials(child).forEach((material) => {
      if (seen.has(material)) return;
      seen.add(material);
      setMaterialTime(material, time);
    });
  });
};

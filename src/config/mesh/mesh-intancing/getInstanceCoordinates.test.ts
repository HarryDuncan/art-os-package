import { describe, expect, it } from "vitest";
import { createBoundingBox } from "../../../utils/three-dimension-space/createBoundingBox";
import { getInstanceCoordinates } from "./getInstanceCoordinates";
import { setUpInstancedMeshes } from "./setUpInstancedMeshes";
import { MeshComponentConfig } from "../../config.types";

const box = createBoundingBox({
  width: 400,
  height: 200,
  depth: 100,
  center: { x: 0, y: 0, z: 0 },
});

describe("getInstanceCoordinates", () => {
  it("spreads only on X and keeps Y and Z at the box center when axis config is missing", () => {
    const positions = getInstanceCoordinates(3, box);

    expect(new Set(positions.map((position) => position.x)).size).toBe(3);
    expect(positions.every((position) => position.y === 0)).toBe(true);
    expect(positions.every((position) => position.z === 0)).toBe(true);
    expect(positions.map((position) => position.x)).toEqual([-200, -100, 0]);
  });

  it("spreads equidistant Y and leaves X and Z centered when those axes are none", () => {
    const positions = getInstanceCoordinates(3, box, {
      x: "none",
      y: "equidistant",
      z: "none",
    });

    expect(positions.every((position) => position.x === 0)).toBe(true);
    expect(positions.every((position) => position.z === 0)).toBe(true);
    expect(positions.map((position) => position.y)).toEqual([-100, -50, 0]);
  });

  it("keeps random positions inside the box and at least one slot apart", () => {
    const samples = [0.05, 0.07, 0.35, 0.65, 0.95];
    let sampleIndex = 0;
    const positions = getInstanceCoordinates(
      4,
      box,
      {
        x: "random",
        y: "none",
        z: "none",
      },
      () => samples[sampleIndex++] ?? 0.5,
    );
    const slot = 400 / 4;

    expect(positions).toHaveLength(4);
    positions.forEach((position) => {
      expect(position.x).toBeGreaterThanOrEqual(-200);
      expect(position.x).toBeLessThanOrEqual(200);
      expect(position.y).toBe(0);
      expect(position.z).toBe(0);
    });

    for (let i = 0; i < positions.length; i += 1) {
      for (let j = i + 1; j < positions.length; j += 1) {
        expect(Math.abs(positions[i].x - positions[j].x)).toBeGreaterThanOrEqual(
          slot,
        );
      }
    }
  });
});

describe("setUpInstancedMeshes", () => {
  it("uses the default X spread when axisDistribution is omitted", () => {
    const instances = setUpInstancedMeshes([
      {
        guid: "mesh-a",
        multipleInstanceConfig: {
          instanceCount: 3,
          boundingBoxConfig: {
            width: 400,
            height: 100,
            depth: 100,
            center: { x: 0, y: 0, z: 0 },
          },
        },
      } as MeshComponentConfig,
    ]);

    expect(instances).toHaveLength(3);
    expect(new Set(instances.map((instance) => instance.position?.x)).size).toBe(
      3,
    );
    expect(instances.every((instance) => instance.position?.y === 0)).toBe(true);
    expect(instances.every((instance) => instance.position?.z === 0)).toBe(true);
  });
});

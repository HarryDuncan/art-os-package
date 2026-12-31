import { describe, expect, it } from "vitest";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import { Asset } from "../../../assets/types";
import { MeshComponentConfig } from "../../config.types";
import { formatGltfGeometry } from "./formatGltfGeometry";
import { setUpMeshGroups } from "./setUpMeshGroups";
import { applyMeshTransforms } from "../mesh-transforms/applyMeshTransforms";
import { ATTRIBUTE_VALUE_TYPES } from "../../material/shaders/schema";

const createEyeScene = () => {
  const group = new Group();
  ["iris", "pupil", "scalera"].forEach((name) => {
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
    mesh.name = name;
    group.add(mesh);
  });
  return group;
};

const eyeAsset = (): Asset =>
  ({
    guid: "eye-asset",
    name: "eye-file",
    assetType: "MODEL3D",
    data: createEyeScene(),
  }) as Asset;

const eyeMesh = (): MeshComponentConfig =>
  ({
    guid: "display-mesh",
    name: "display mesh",
    assetId: "eye-asset",
    materialId: "iris-material",
    meshType: "MESH",
    subMeshes: [
      { id: "iris", name: "iris", materialId: "iris-material" },
      { id: "pupil", name: "pupil", materialId: "pupil-material" },
      { id: "scalera", name: "scalera", materialId: "scalera-material" },
    ],
  }) as MeshComponentConfig;

describe("formatGltfGeometry", () => {
  it("returns one formatted geometry per GLTF submesh", () => {
    const formatted = formatGltfGeometry([eyeAsset()], [eyeMesh()]);

    expect(formatted.map((geometry) => geometry.geometryId)).toEqual([
      "iris",
      "pupil",
      "scalera",
    ]);
    expect(formatted.every((geometry) => geometry.meshId === "display-mesh")).toBe(
      true,
    );
    expect(formatted.map((geometry) => geometry.materialId)).toEqual([
      "iris-material",
      "pupil-material",
      "scalera-material",
    ]);
  });
});

describe("GLTF mesh transforms", () => {
  it("applies a composite target only to the matching submesh", () => {
    const meshConfig = eyeMesh();
    const formatted = formatGltfGeometry([eyeAsset()], [meshConfig]);
    const transformed = applyMeshTransforms(
      [
        {
          guid: "pupil-material",
          transformedMeshIds: ["display-mesh::pupil"],
          values: {
            pupilFlag: {
              type: ATTRIBUTE_VALUE_TYPES.SINGLE_VALUE,
              value: 1,
            },
          },
          outputMapping: {},
          inputMapping: {},
        },
      ],
      formatted,
      [eyeAsset()],
      [meshConfig],
    );

    const pupil = transformed.find((geometry) => geometry.geometryId === "pupil");
    const iris = transformed.find((geometry) => geometry.geometryId === "iris");
    const scalera = transformed.find(
      (geometry) => geometry.geometryId === "scalera",
    );

    expect(pupil?.geometry.getAttribute("a_pupilFlag")).toBeTruthy();
    expect(iris?.geometry.getAttribute("a_pupilFlag")).toBeUndefined();
    expect(scalera?.geometry.getAttribute("a_pupilFlag")).toBeUndefined();
  });

  it("does not treat a legacy parent guid as every GLTF submesh", () => {
    const meshConfig = eyeMesh();
    const formatted = formatGltfGeometry([eyeAsset()], [meshConfig]);
    const transformed = applyMeshTransforms(
      [
        {
          guid: "pupil-material",
          transformedMeshIds: ["display-mesh"],
          values: {
            pupilFlag: {
              type: ATTRIBUTE_VALUE_TYPES.SINGLE_VALUE,
              value: 1,
            },
          },
          outputMapping: {},
          inputMapping: {},
        },
      ],
      formatted,
      [eyeAsset()],
      [meshConfig],
    );

    expect(
      transformed.every(
        (geometry) => !geometry.geometry.getAttribute("a_pupilFlag"),
      ),
    ).toBe(true);
  });

  it("assigns transformed geometry back onto the rendered GLTF group", () => {
    const meshConfig = eyeMesh();
    const asset = eyeAsset();
    const formatted = formatGltfGeometry([asset], [meshConfig]);
    const transformed = applyMeshTransforms(
      [
        {
          guid: "pupil-material",
          transformedMeshIds: ["display-mesh::pupil"],
          values: {
            pupilFlag: {
              type: ATTRIBUTE_VALUE_TYPES.SINGLE_VALUE,
              value: 1,
            },
          },
          outputMapping: {},
          inputMapping: {},
        },
      ],
      formatted,
      [asset],
      [meshConfig],
    );

    const [group] = setUpMeshGroups([asset], [meshConfig], [], transformed);
    const pupil = group.children.find((child) => child.name === "pupil") as Mesh;
    const iris = group.children.find((child) => child.name === "iris") as Mesh;

    expect(pupil.geometry.getAttribute("a_pupilFlag")).toBeTruthy();
    expect(iris.geometry.getAttribute("a_pupilFlag")).toBeUndefined();
  });
});

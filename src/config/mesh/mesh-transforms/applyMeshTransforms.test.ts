import { describe, expect, it } from "vitest";
import { BoxGeometry } from "three";
import { FormattedGeometry } from "../../../assets/geometry/geometry.types";
import { ATTRIBUTE_VALUE_TYPES } from "../../material/shaders/schema";
import { applyMeshTransforms } from "./applyMeshTransforms";
import { MeshComponentConfig } from "../../config.types";

const geometry = (
  meshId: string,
  geometryId?: string,
): FormattedGeometry =>
  ({
    meshId,
    geometryId,
    assetId: "asset",
    geometry: new BoxGeometry(1, 1, 1),
  }) as FormattedGeometry;

describe("applyMeshTransforms", () => {
  it("returns updated geometry for a regular mesh guid", () => {
    const meshConfig = {
      guid: "mesh-a",
      materialId: "mat-1",
    } as MeshComponentConfig;
    const [transformed] = applyMeshTransforms(
      [
        {
          guid: "mat-1",
          transformedMeshIds: ["mesh-a"],
          values: {
            flag: {
              type: ATTRIBUTE_VALUE_TYPES.SINGLE_VALUE,
              value: 1,
            },
          },
          outputMapping: {},
          inputMapping: {},
        },
      ],
      [geometry("mesh-a")],
      [],
      [meshConfig],
    );

    expect(transformed.geometry.getAttribute("a_flag")).toBeTruthy();
  });
});

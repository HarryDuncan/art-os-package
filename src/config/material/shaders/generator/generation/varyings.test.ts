import { describe, expect, it } from "vitest";
import {
  DEFAULT_PARAMETERS,
  VIEW_POSITION_VARYING,
} from "../../schema/parameters";
import { generateVaryings } from "./varyings";
import { ParameterConfig } from "../../schema/types";

describe("generateVaryings", () => {
  it("declares and instantiates the default view position varying", () => {
    const parameterMap = new Map<string, ParameterConfig>([
      [
        VIEW_POSITION_VARYING.key,
        {
          ...VIEW_POSITION_VARYING,
          guid: "view-position",
          type: "parameter",
        } as ParameterConfig,
      ],
    ]);

    const { varyingDeclaration, varyingInstantiation } = generateVaryings(
      parameterMap,
      [],
    );

    expect(DEFAULT_PARAMETERS).toContainEqual(VIEW_POSITION_VARYING);
    expect(varyingDeclaration).toContain(" varying vec4 vViewPosition;");
    expect(varyingInstantiation).toContain(
      "vViewPosition = modelViewMatrix * vertexPoint;",
    );
  });
});

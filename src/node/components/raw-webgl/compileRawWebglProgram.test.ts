import { describe, expect, it } from "vitest";
import { collectActiveUniforms } from "./compileRawWebglProgram";

describe("collectActiveUniforms", () => {
  it("indexes array uniforms without the [0] suffix", () => {
    const infos = [
      { name: "weights[0]", type: 0x1406, size: 4 },
      { name: "color", type: 0x8b51, size: 1 },
    ];
    const gl = {
      ACTIVE_UNIFORMS: 0x8b86,
      getProgramParameter: () => infos.length,
      getActiveUniform: (_program: unknown, index: number) => infos[index],
    } as unknown as WebGL2RenderingContext;

    const uniforms = collectActiveUniforms(gl, {} as WebGLProgram);

    expect(uniforms.get("weights")).toEqual({ type: 0x1406, size: 4 });
    expect(uniforms.get("weights[0]")).toEqual({ type: 0x1406, size: 4 });
    expect(uniforms.get("color")).toEqual({ type: 0x8b51, size: 1 });
  });
});

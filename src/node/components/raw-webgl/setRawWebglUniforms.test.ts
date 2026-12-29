import { describe, expect, it, vi } from "vitest";
import { RawWebglActiveUniform } from "./compileRawWebglProgram";
import { setRawWebglUniform } from "./setRawWebglUniforms";

const GL = {
  FLOAT: 0x1406,
  FLOAT_VEC2: 0x8b50,
  FLOAT_VEC3: 0x8b51,
  FLOAT_VEC4: 0x8b52,
  INT: 0x1404,
  BOOL: 0x8b56,
  FLOAT_MAT3: 0x8b5b,
  FLOAT_MAT4: 0x8b5c,
  SAMPLER_2D: 0x8b5e,
} as const;

const calls = {
  uniform1f: vi.fn(),
  uniform1fv: vi.fn(),
  uniform1i: vi.fn(),
  uniform1iv: vi.fn(),
  uniform2fv: vi.fn(),
  uniform3fv: vi.fn(),
  uniform4fv: vi.fn(),
  uniformMatrix3fv: vi.fn(),
  uniformMatrix4fv: vi.fn(),
};

const gl = { ...GL, ...calls } as unknown as WebGL2RenderingContext;
const location = {} as WebGLUniformLocation;

const active = (type: number, size = 1): RawWebglActiveUniform => ({ type, size });

const reset = () => {
  Object.values(calls).forEach((fn) => fn.mockClear());
};

describe("setRawWebglUniform", () => {
  it("sets an int with uniform1i", () => {
    reset();
    setRawWebglUniform(gl, location, 3, active(GL.INT));
    expect(calls.uniform1i).toHaveBeenCalledWith(location, 3);
    expect(calls.uniform1f).not.toHaveBeenCalled();
  });

  it("sets a bool with uniform1i", () => {
    reset();
    setRawWebglUniform(gl, location, 1, active(GL.BOOL));
    expect(calls.uniform1i).toHaveBeenCalledWith(location, 1);
    expect(calls.uniform1f).not.toHaveBeenCalled();
  });

  it("sets a float with uniform1f", () => {
    reset();
    setRawWebglUniform(gl, location, 0.5, active(GL.FLOAT));
    expect(calls.uniform1f).toHaveBeenCalledWith(location, 0.5);
  });

  it("sets a float array with uniform1fv even when it has four elements", () => {
    reset();
    const value = new Float32Array([1, 2, 3, 4]);
    setRawWebglUniform(gl, location, value, active(GL.FLOAT, 4));
    expect(calls.uniform1fv).toHaveBeenCalledWith(location, value);
    expect(calls.uniform4fv).not.toHaveBeenCalled();
  });

  it("sets an int array with uniform1iv", () => {
    reset();
    const value = new Int32Array([1, 0, 1]);
    setRawWebglUniform(gl, location, value, active(GL.INT, 3));
    expect(calls.uniform1iv).toHaveBeenCalledWith(location, value);
    expect(calls.uniform1fv).not.toHaveBeenCalled();
  });

  it("sets a vec3 from a typed array with uniform3fv", () => {
    reset();
    const value = new Float32Array([0.1, 0.2, 0.3]);
    setRawWebglUniform(gl, location, value, active(GL.FLOAT_VEC3));
    expect(calls.uniform3fv).toHaveBeenCalledWith(location, value);
    expect(calls.uniform1fv).not.toHaveBeenCalled();
  });

  it("uploads a vec3 array with uniform3fv, including a length of 9", () => {
    reset();
    const value = new Float32Array(9).fill(1);
    setRawWebglUniform(gl, location, value, active(GL.FLOAT_VEC3, 3));
    expect(calls.uniform3fv).toHaveBeenCalledWith(location, value);
    expect(calls.uniformMatrix3fv).not.toHaveBeenCalled();
  });

  it("uploads a float array with uniform1fv, including a length of 9 or 16", () => {
    reset();
    const nine = new Float32Array(9).fill(2);
    setRawWebglUniform(gl, location, nine, active(GL.FLOAT, 9));
    expect(calls.uniform1fv).toHaveBeenCalledWith(location, nine);
    expect(calls.uniformMatrix3fv).not.toHaveBeenCalled();

    reset();
    const sixteen = new Float32Array(16).fill(2);
    setRawWebglUniform(gl, location, sixteen, active(GL.FLOAT, 16));
    expect(calls.uniform1fv).toHaveBeenCalledWith(location, sixteen);
    expect(calls.uniformMatrix4fv).not.toHaveBeenCalled();
  });

  it("does not upload more elements than the active array size", () => {
    reset();
    const value = new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    setRawWebglUniform(gl, location, value, active(GL.FLOAT, 4));
    expect(calls.uniform1fv).toHaveBeenCalledWith(
      location,
      new Float32Array([1, 2, 3, 4]),
    );
  });

  it("uses the vector setter when a plain array is longer than four", () => {
    reset();
    const value = [1, 0, 0, 0, 1, 0];
    setRawWebglUniform(gl, location, value, active(GL.FLOAT_VEC3, 2));
    expect(calls.uniform3fv).toHaveBeenCalledWith(location, value);
    expect(calls.uniform1fv).not.toHaveBeenCalled();
  });

  it("sets a mat4 with uniformMatrix4fv", () => {
    reset();
    const value = new Float32Array(16);
    value[0] = 1;
    setRawWebglUniform(gl, location, value, active(GL.FLOAT_MAT4));
    expect(calls.uniformMatrix4fv).toHaveBeenCalledWith(location, false, value);
  });

  it("leaves samplers alone", () => {
    reset();
    setRawWebglUniform(gl, location, 0, active(GL.SAMPLER_2D));
    expect(calls.uniform1f).not.toHaveBeenCalled();
    expect(calls.uniform1i).not.toHaveBeenCalled();
  });

  it("does nothing without a linked uniform", () => {
    reset();
    setRawWebglUniform(gl, location, [1, 2, 3], undefined);
    expect(calls.uniform3fv).not.toHaveBeenCalled();
    expect(calls.uniform1fv).not.toHaveBeenCalled();
  });
});

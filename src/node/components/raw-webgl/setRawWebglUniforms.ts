import { RawWebglActiveUniform } from "./compileRawWebglProgram";

// Dispatch follows the type the linker reported for this uniform. The JS
// value's shape is not a reliable guide: `int` and `bool` are stored as
// numbers, and vector / matrix arrays are packed into one flat typed array.
// Calling `uniform1f` or `uniform*fv` for the wrong width is rejected with
// "Uniform size does not match uniform method."

const isNumberList = (
  value: unknown,
): value is number[] | Float32Array | Int32Array =>
  Array.isArray(value) || value instanceof Float32Array || value instanceof Int32Array;

const floatWidth = (gl: WebGL2RenderingContext, type: number): number => {
  if (type === gl.FLOAT) return 1;
  if (type === gl.FLOAT_VEC2) return 2;
  if (type === gl.FLOAT_VEC3) return 3;
  if (type === gl.FLOAT_VEC4) return 4;
  if (type === gl.FLOAT_MAT2) return 4;
  if (type === gl.FLOAT_MAT3) return 9;
  if (type === gl.FLOAT_MAT4) return 16;
  return 0;
};

const intWidth = (gl: WebGL2RenderingContext, type: number): number => {
  if (type === gl.INT || type === gl.BOOL) return 1;
  if (type === gl.INT_VEC2 || type === gl.BOOL_VEC2) return 2;
  if (type === gl.INT_VEC3 || type === gl.BOOL_VEC3) return 3;
  if (type === gl.INT_VEC4 || type === gl.BOOL_VEC4) return 4;
  return 0;
};

/** False for samplers and any type this uploader does not know how to set. */
export const canSetRawWebglUniform = (
  gl: WebGL2RenderingContext,
  type: number,
): boolean => floatWidth(gl, type) > 0 || intWidth(gl, type) > 0;

const uploadCount = (sourceLength: number, width: number, arraySize: number) => {
  const size = arraySize > 0 ? arraySize : 1;
  const available = Math.floor(sourceLength / width);
  return Math.min(size, available) * width;
};

const floatList = (source: ArrayLike<number>, length: number): Float32Array | number[] => {
  if (
    source.length === length &&
    (Array.isArray(source) || source instanceof Float32Array)
  ) {
    return source;
  }
  const out = new Float32Array(length);
  for (let i = 0; i < length; i += 1) out[i] = source[i] ?? 0;
  return out;
};

const intList = (source: ArrayLike<number>, length: number): Int32Array | number[] => {
  if (
    source.length === length &&
    (Array.isArray(source) || source instanceof Int32Array)
  ) {
    return source;
  }
  const out = new Int32Array(length);
  for (let i = 0; i < length; i += 1) out[i] = source[i] ?? 0;
  return out;
};

const uploadFloats = (
  gl: WebGL2RenderingContext,
  location: WebGLUniformLocation,
  type: number,
  width: number,
  data: Float32Array | number[],
) => {
  if (type === gl.FLOAT_MAT2) {
    gl.uniformMatrix2fv(location, false, data);
    return;
  }
  if (type === gl.FLOAT_MAT3) {
    gl.uniformMatrix3fv(location, false, data);
    return;
  }
  if (type === gl.FLOAT_MAT4) {
    gl.uniformMatrix4fv(location, false, data);
    return;
  }
  if (width === 1) {
    if (data.length === 1) gl.uniform1f(location, data[0]);
    else gl.uniform1fv(location, data);
    return;
  }
  if (width === 2) {
    gl.uniform2fv(location, data);
    return;
  }
  if (width === 3) {
    gl.uniform3fv(location, data);
    return;
  }
  gl.uniform4fv(location, data);
};

const uploadInts = (
  gl: WebGL2RenderingContext,
  location: WebGLUniformLocation,
  width: number,
  data: Int32Array | number[],
) => {
  if (width === 1) {
    if (data.length === 1) gl.uniform1i(location, data[0]);
    else gl.uniform1iv(location, data);
    return;
  }
  if (width === 2) {
    gl.uniform2iv(location, data);
    return;
  }
  if (width === 3) {
    gl.uniform3iv(location, data);
    return;
  }
  gl.uniform4iv(location, data);
};

export const setRawWebglUniform = (
  gl: WebGL2RenderingContext,
  location: WebGLUniformLocation | null,
  value: unknown,
  active: RawWebglActiveUniform | undefined,
) => {
  if (location === null || !active) return;

  const floats = floatWidth(gl, active.type);
  const ints = floats === 0 ? intWidth(gl, active.type) : 0;
  const width = floats || ints;
  // Samplers are bound with `uniform1i` from the texture unit allocator.
  // A numeric material value of `0` must not overwrite that unit.
  if (width === 0) return;

  if (typeof value === "number" && width === 1) {
    if (ints) gl.uniform1i(location, value);
    else gl.uniform1f(location, value);
    return;
  }

  const source: ArrayLike<number> =
    typeof value === "number" ? [value] : isNumberList(value) ? value : [];
  let length = uploadCount(source.length, width, active.size);
  if (length < width) length = width;
  if (ints) {
    uploadInts(gl, location, width, intList(source, length));
    return;
  }
  uploadFloats(gl, location, active.type, width, floatList(source, length));
};

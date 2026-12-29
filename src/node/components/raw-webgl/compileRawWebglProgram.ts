export type RawWebglActiveUniform = {
  /** `gl.getActiveUniform` type: `FLOAT`, `FLOAT_VEC3`, `INT`, `SAMPLER_2D`, ... */
  type: number;
  /** Array length. `1` for a uniform that is not an array. */
  size: number;
};

export type RawWebglProgramHandles = {
  program: WebGLProgram;
  vertexShader: WebGLShader;
  fragmentShader: WebGLShader;
  attribs: {
    position: number;
    normal: number;
    uv: number;
  };
  /**
   * Linked uniform type and array size, keyed by the GLSL name. Array
   * uniforms are also indexed without the `[0]` suffix `getActiveUniform`
   * appends, which is the name the rest of the renderer looks up.
   */
  activeUniforms: Map<string, RawWebglActiveUniform>;
  getUniformLocation: (name: string) => WebGLUniformLocation | null;
};

// `getActiveUniform` reports `uniform float weights[4]` as `"weights[0]"`.
const uniformLookupName = (name: string) => name.replace(/\[0\]$/, "");

export const collectActiveUniforms = (
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
): Map<string, RawWebglActiveUniform> => {
  const uniforms = new Map<string, RawWebglActiveUniform>();
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i += 1) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    const record = { type: info.type, size: info.size };
    uniforms.set(info.name, record);
    const lookupName = uniformLookupName(info.name);
    if (lookupName !== info.name) uniforms.set(lookupName, record);
  }
  return uniforms;
};

export const compileShader = (
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error("Failed to allocate WebGLShader");
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "(no info log)";
    gl.deleteShader(shader);
    const stage = type === gl.VERTEX_SHADER ? "vertex" : "fragment";
    throw new Error(`Failed to compile ${stage} shader:\n${log}\n---\n${source}`);
  }
  return shader;
};

export const linkProgram = (
  gl: WebGL2RenderingContext,
  vertexShader: WebGLShader,
  fragmentShader: WebGLShader,
): WebGLProgram => {
  const program = gl.createProgram();
  if (!program) {
    throw new Error("Failed to allocate WebGLProgram");
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? "(no info log)";
    gl.deleteProgram(program);
    throw new Error(`Failed to link WebGL program:\n${log}`);
  }
  return program;
};

export const buildRawWebglProgram = (
  gl: WebGL2RenderingContext,
  vertexShaderSource: string,
  fragmentShaderSource: string,
): RawWebglProgramHandles => {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = compileShader(
    gl,
    gl.FRAGMENT_SHADER,
    fragmentShaderSource,
  );
  const program = linkProgram(gl, vertexShader, fragmentShader);
  const activeUniforms = collectActiveUniforms(gl, program);

  // Misses are cached too: registry-driven uniforms are looked up every frame
  // against every program, and most programs don't declare most of them.
  const uniformLocations = new Map<string, WebGLUniformLocation | null>();
  const getUniformLocation = (name: string) => {
    let location = uniformLocations.get(name);
    if (location === undefined) {
      location = gl.getUniformLocation(program, name);
      uniformLocations.set(name, location);
    }
    return location;
  };

  return {
    program,
    vertexShader,
    fragmentShader,
    attribs: {
      position: gl.getAttribLocation(program, "position"),
      normal: gl.getAttribLocation(program, "normal"),
      uv: gl.getAttribLocation(program, "uv"),
    },
    activeUniforms,
    getUniformLocation,
  };
};

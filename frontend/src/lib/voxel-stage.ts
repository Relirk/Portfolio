import { frameDelta } from "./frame";
import { palette, sprites, type SpriteName } from "./sprites";

// Draws sprites as voxels with plain WebGL2. Every cube is static on the GPU;
// breaking an item apart only changes one uniform, so a frame costs one draw
// call per item and no buffer uploads.

export type VoxelItem = {
  sprite: SpriteName;
  /** Height of the item as a fraction of the figure (orbit) or canvas (center, free). */
  size: number;
  /** Starting angle on the orbit, in turns. */
  angle?: number;
  /** Vertical position on the orbit, from -0.5 (bottom) to 0.5 (top). */
  height?: number;
};

/** Part of an item that the "free" layout leaves to its owner. */
export type VoxelBody = {
  /** Position from the centre of the canvas, in canvas heights. */
  left: number;
  top: number;
  yaw: number;
  pitch: number;
  /** How far apart the cubes are: 0 is whole, above 2.4 they are gone. */
  burst: number;
  velocity: number;
  /** Burst that the item settles at. */
  rest: number;
};

type Options = {
  canvas: HTMLCanvasElement;
  items: VoxelItem[];
  /** "free" leaves the position of the items to onStep. */
  layout: "orbit" | "center" | "free";
  /** Image the items orbit. Its transparent pixels let items show through. */
  figure?: HTMLImageElement | null;
  still: boolean;
  /** Runs before each frame, with the time since the last one in seconds. */
  onStep?: (delta: number, bodies: VoxelBody[]) => void;
  /** Runs after every item was broken apart by the visitor. */
  onAllBroken?: () => void;
};

const CUBE_DEPTH = 2;
const SPREAD = 9;
const MAX_PIXELS = 2_200_000;
/** Burst from which the cubes have no size left. */
const GONE = 2.4;

const vertexShader = `#version 300 es
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 iPosition;
layout(location=3) in vec3 iColor;
layout(location=4) in vec4 iScatter;
uniform vec4 uView;
uniform float uDistance;
uniform vec3 uCenter;
uniform mat3 uRotation;
uniform float uScale;
uniform float uBurst;
out vec3 vNormal;
out vec3 vFace;
out vec3 vLocal;
out vec3 vColor;

vec3 spin(vec3 v, vec3 axis, float angle) {
  return mix(dot(axis, v) * axis, v, cos(angle)) + cross(axis, v) * sin(angle);
}

void main() {
  vec3 axis = normalize(iScatter.yzx + vec3(0.01));
  float angle = uBurst * iScatter.w * 7.0;
  float size = clamp(1.0 - uBurst * 0.42, 0.0, 1.0);
  vec3 cube = spin(aPosition * size, axis, angle);
  vec3 local = iPosition + cube + iScatter.xyz * iScatter.w * uBurst * ${SPREAD.toFixed(1)};
  vec3 world = uRotation * local * uScale + uCenter;
  vNormal = uRotation * spin(aNormal, axis, angle);
  vFace = abs(aNormal);
  vLocal = abs(aPosition);
  vColor = iColor;
  gl_Position = vec4(world.xy * uView.xy, uView.z * (world.z - uDistance) + uView.w, uDistance - world.z);
}`;

const fragmentShader = `#version 300 es
precision mediump float;
in vec3 vNormal;
in vec3 vFace;
in vec3 vLocal;
in vec3 vColor;
out vec4 color;

void main() {
  vec3 normal = normalize(vNormal);
  float key = max(dot(normal, normalize(vec3(-0.45, 0.75, 0.6))), 0.0);
  float fill = max(dot(normal, normalize(vec3(0.8, -0.1, 0.4))), 0.0);
  float shine = pow(max(dot(normal, normalize(vec3(-0.25, 0.4, 1.0))), 0.0), 24.0);
  // A lighter rim on each cube reads as a bevel.
  vec3 side = vLocal * (1.0 - vFace);
  float rim = smoothstep(0.4, 0.5, max(side.x, max(side.y, side.z)));
  vec3 lit = vColor * (0.5 + 0.55 * key + 0.18 * fill) + shine * 0.12;
  color = vec4(mix(lit, lit * 1.22 + 0.06, rim), 1.0);
}`;

// Writes only depth, where the figure is opaque, so items pass behind it.
const figureVertexShader = `#version 300 es
layout(location=0) in vec2 aCorner;
uniform vec4 uRect;
uniform vec4 uView;
uniform float uDistance;
out vec2 vUv;
void main() {
  vUv = vec2(aCorner.x, 1.0 - aCorner.y);
  vec2 world = uRect.xy + aCorner * uRect.zw;
  gl_Position = vec4(world * uView.xy, uView.z * -uDistance + uView.w, uDistance);
}`;

const figureFragmentShader = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uFigure;
out vec4 color;
void main() {
  if (texture(uFigure, vUv).a < 0.5) discard;
  color = vec4(0.0);
}`;

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Could not link the voxel shader");
  }
  return program;
}

function cubeVertices() {
  const data: number[] = [];
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [-1, 1]) {
      const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ];
      for (const [u, v] of corners) {
        const position = [0, 0, 0];
        position[axis] = sign * 0.5;
        position[(axis + 1) % 3] = u * 0.5 * sign;
        position[(axis + 2) % 3] = v * 0.5;
        const normal = [0, 0, 0];
        normal[axis] = sign;
        data.push(...position, ...normal);
      }
    }
  }
  return new Float32Array(data);
}

function spriteInstances(name: SpriteName) {
  const rows: string[] = sprites[name];
  const width = rows[0].length;
  const data: number[] = [];
  rows.forEach((row, y) => {
    [...row].forEach((key, x) => {
      if (key === ".") return;
      const color = palette[key];
      const rgb = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255);
      for (let z = 0; z < CUBE_DEPTH; z++) {
        const position = [
          x - (width - 1) / 2,
          (rows.length - 1) / 2 - y,
          z - (CUBE_DEPTH - 1) / 2,
        ];
        const direction = [
          position[0] * 0.16 + Math.random() - 0.5,
          position[1] * 0.16 + Math.random() - 0.5,
          Math.random() * 2 - 1,
        ];
        data.push(...position, ...rgb, ...direction, 0.35 + Math.random() * 0.65);
      }
    });
  });
  return { data: new Float32Array(data), count: data.length / 10, rows: rows.length };
}

/** Returns the function that stops the scene, or null without WebGL2. */
export function createVoxelStage({
  canvas,
  items,
  layout,
  figure = null,
  still,
  onStep,
  onAllBroken,
}: Options) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl || gl.isContextLost()) return null;

  const program = createProgram(gl, vertexShader, fragmentShader);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    view: uniform("uView"),
    distance: uniform("uDistance"),
    center: uniform("uCenter"),
    rotation: uniform("uRotation"),
    scale: uniform("uScale"),
    burst: uniform("uBurst"),
  };

  const cube = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cube);
  gl.bufferData(gl.ARRAY_BUFFER, cubeVertices(), gl.STATIC_DRAW);

  const bodies = items.map((item, index) => {
    const instances = spriteInstances(item.sprite);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, cube);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, instances.data, gl.STATIC_DRAW);
    for (const [location, size, offset] of [
      [2, 3, 0],
      [3, 3, 12],
      [4, 4, 24],
    ]) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 40, offset);
      gl.vertexAttribDivisor(location, 1);
    }
    return {
      ...item,
      ...instances,
      vao,
      index,
      burst: still ? 0 : 1.5 + index * 0.18,
      velocity: 0,
      rest: 0,
      left: 0,
      top: 0,
      yaw: 0,
      pitch: 0,
      // Last position on screen, in pixels from the centre of the canvas.
      x: 0,
      y: 0,
      radius: 0,
    };
  });

  const figureProgram = figure && createProgram(gl, figureVertexShader, figureFragmentShader);
  const figureVao = figure && gl.createVertexArray();
  if (figure) {
    gl.bindVertexArray(figureVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, figure);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  gl.enable(gl.DEPTH_TEST);

  const area = canvas.parentElement!;
  const size = { width: 1, height: 1 };
  // Centre of the orbit and figure size, in pixels from the centre of the canvas.
  const anchor = { x: 0, y: 0, width: 1, height: 1 };
  const pointer = { x: 0, y: 0, inside: false };
  const look = { x: 0, y: 0 };
  const broken = new Set<number>();
  let hovered = -1;
  let frame = 0;
  let last = 0;
  let time = 0;

  function measure() {
    const bounds = canvas.getBoundingClientRect();
    size.width = bounds.width;
    size.height = bounds.height;
    const ratio = Math.min(
      window.devicePixelRatio,
      2,
      Math.sqrt(MAX_PIXELS / Math.max(bounds.width * bounds.height, 1)),
    );
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    gl!.viewport(0, 0, canvas.width, canvas.height);

    const target = (figure ?? canvas).getBoundingClientRect();
    anchor.x = target.left + target.width / 2 - bounds.left - bounds.width / 2;
    anchor.y = bounds.top + bounds.height / 2 - target.top - target.height / 2;
    anchor.width = target.width;
    anchor.height = target.height;
  }

  function place(body: (typeof bodies)[number]) {
    if (layout === "free") {
      return { x: body.left * size.height, y: body.top * size.height, z: 0 };
    }
    if (layout === "center") {
      body.yaw = look.x * 0.8 - 0.4 + Math.sin(time * 0.7) * 0.25;
      body.pitch = -look.y * 0.5 + 0.35 + Math.sin(time * 0.9) * 0.08;
      return { x: anchor.x, y: anchor.y + Math.sin(time * 1.3) * size.height * 0.02, z: 0 };
    }
    // The orbit leans forward, so items pass in front of the chest, not the face.
    const turn = ((body.angle ?? 0) + time * 0.022) * Math.PI * 2;
    const radius = Math.min(anchor.width * 0.58, size.width * 0.45);
    body.yaw = time * 0.5 + body.index * 1.7 + look.x * 0.5;
    body.pitch = Math.sin(time * 0.6 + body.index) * 0.25 + look.y * 0.3;
    return {
      x: anchor.x + Math.cos(turn) * radius + look.x * 18,
      y:
        anchor.y +
        (body.height ?? 0) * anchor.height +
        Math.sin(time * 1.1 + body.index * 2) * 10 -
        Math.sin(turn) * anchor.height * 0.24 -
        look.y * 12,
      z: Math.sin(turn) * anchor.width * 0.5,
    };
  }

  function draw() {
    const distance = Math.max(size.height, size.width) * 1.5;
    const near = distance * 0.05;
    const far = distance * 3;
    const view = [
      (2 * distance) / size.width,
      (2 * distance) / size.height,
      -(far + near) / (far - near),
      (-2 * far * near) / (far - near),
    ] as const;

    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);

    if (figureProgram) {
      gl!.useProgram(figureProgram);
      gl!.uniform4f(gl!.getUniformLocation(figureProgram, "uView"), ...view);
      gl!.uniform1f(gl!.getUniformLocation(figureProgram, "uDistance"), distance);
      gl!.uniform4f(
        gl!.getUniformLocation(figureProgram, "uRect"),
        anchor.x - anchor.width / 2,
        anchor.y - anchor.height / 2,
        anchor.width,
        anchor.height,
      );
      gl!.colorMask(false, false, false, false);
      gl!.bindVertexArray(figureVao);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      gl!.colorMask(true, true, true, true);
    }

    gl!.useProgram(program);
    gl!.uniform4f(uniforms.view, ...view);
    gl!.uniform1f(uniforms.distance, distance);
    for (const body of bodies) {
      const at = place(body);
      const scale = (body.size * anchor.height) / body.rows;
      const perspective = distance / (distance - at.z);
      body.x = at.x * perspective;
      body.y = at.y * perspective;
      body.radius = body.size * anchor.height * perspective * 0.75;
      if (body.burst > GONE || Math.abs(body.x) > size.width / 2 + body.radius) continue;

      const cy = Math.cos(body.yaw);
      const sy = Math.sin(body.yaw);
      const cx = Math.cos(body.pitch);
      const sx = Math.sin(body.pitch);
      gl!.uniformMatrix3fv(uniforms.rotation, false, [
        cy, sx * sy, -cx * sy,
        0, cx, sx,
        sy, -sx * cy, cx * cy,
      ]);
      gl!.uniform3f(uniforms.center, at.x, at.y, at.z);
      gl!.uniform1f(uniforms.scale, scale);
      gl!.uniform1f(uniforms.burst, Math.max(body.burst, 0));
      gl!.bindVertexArray(body.vao);
      gl!.drawArraysInstanced(gl!.TRIANGLES, 0, 36, body.count);
    }
  }

  function bodyAt(x: number, y: number) {
    return bodies.findIndex((body) => Math.hypot(body.x - x, body.y - y) < body.radius);
  }

  function tick(now: number) {
    const delta = frameDelta(now, last);
    last = now;
    time += delta;

    const ease = 1 - Math.exp(-delta * 5);
    look.x += ((pointer.inside ? (pointer.x / size.width) * 2 : 0) - look.x) * ease;
    look.y += ((pointer.inside ? (-pointer.y / size.height) * 2 : 0) - look.y) * ease;

    // The orbit falls apart as the page scrolls away from it.
    const scatter = layout === "orbit" ? Math.max(0, window.scrollY / size.height - 0.15) * 1.6 : 0;
    onStep?.(delta, bodies);
    for (const body of bodies) {
      const rest = body.rest + scatter + (body.index === hovered ? 0.1 : 0);
      body.velocity += ((rest - body.burst) * 26 - body.velocity * 6.5) * delta;
      body.burst += body.velocity * delta;
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function toCanvas(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left - bounds.width / 2;
    pointer.y = bounds.top + bounds.height / 2 - event.clientY;
    const onControl = (event.target as Element).closest("a, button") !== null;
    return onControl ? -1 : bodyAt(pointer.x, pointer.y);
  }

  function onMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    pointer.inside = true;
    hovered = toCanvas(event);
    area.style.cursor = hovered >= 0 ? "pointer" : "";
  }

  function onLeave() {
    pointer.inside = false;
    hovered = -1;
  }

  function onPress(event: PointerEvent) {
    const body = bodies[toCanvas(event)];
    if (!body) return;
    body.velocity = 11;
    broken.add(body.index);
    if (broken.size === bodies.length) {
      broken.clear();
      onAllBroken?.();
    }
  }

  function play() {
    if (frame || still) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  const resize = new ResizeObserver(() => {
    measure();
    if (!frame) draw();
  });
  resize.observe(canvas);
  if (figure) resize.observe(figure);

  const visibility = new IntersectionObserver(([entry]) =>
    entry.isIntersecting ? play() : pause(),
  );
  visibility.observe(canvas);

  // In the "free" layout a press belongs to the owner and breaks nothing.
  if (layout !== "free") {
    area.addEventListener("pointermove", onMove, { passive: true });
    area.addEventListener("pointerleave", onLeave);
    if (!still) area.addEventListener("pointerdown", onPress);
  }
  canvas.addEventListener("webglcontextlost", pause);

  return () => {
    pause();
    resize.disconnect();
    visibility.disconnect();
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    area.removeEventListener("pointerdown", onPress);
    area.style.cursor = "";
  };
}

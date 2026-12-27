import { names, textureRect, type Frame, type Surface } from "./motion";

// Project the food textures onto curved relief meshes. The near edge of
// each bun moves independently of its silhouette as the camera turns.
const vertex = `
attribute vec2 grid;
uniform vec2 screen, center, size;
uniform vec3 turn;
uniform float relief, drape;
varying vec2 uv;
varying float shine;
mat2 rot(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main() {
  uv = grid;
  vec2 p = 2.0 * grid - 1.0;
  float arc = sqrt(max(0.0, 1.0 - p.x*p.x));
  float z = relief * (arc * (.87 - .22*p.y*p.y) - .59);
  vec3 v = vec3(.5 * size * p, size.x*z);
  // A softened slice catches on the patty first, then relaxes at its edges.
  v.y += size.x * drape * (.028 * pow(abs(p.x),4.) + .014 * smoothstep(.25,1.,p.y));
  v.yz = rot(turn.x) * v.yz;
  v.xz = rot(turn.y) * v.xz;
  v.xy = rot(turn.z) * v.xy;
  shine = v.z / max(size.x,1.0);
  vec2 position = center + v.xy / (1.0 - v.z / (screen.y*3.6));
  gl_Position = vec4(position / screen * vec2(2.,-2.) + vec2(-1.,1.),0.,1.);
}`;

const food = `
precision highp float;
uniform sampler2D atlas;
uniform vec4 crop;
uniform float contact;
varying vec2 uv;
varying float shine;
void main() {
  vec4 color = texture2D(atlas, crop.xy + uv*crop.zw, -.28);
  float shade = 1.0 - contact * .56 * (1.0 - smoothstep(.065,.67,uv.y));
  // Restrict the brightest reflections to a soft satin finish.
  color.rgb -= .32 * max(color.rgb - .77 * color.a, vec3(0.));
  color.rgb *= vec3(1.025,.992,.96) * (shade + .12*shine);
  gl_FragColor = color;
}`;

export type Renderer = { draw: (frame: Frame) => void; destroy: () => void };

export function createRenderer(canvas: HTMLCanvasElement, atlas: HTMLImageElement): Renderer {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
  });
  if (!gl) return fallback(canvas, atlas);

  const shader = (type: number, source: string) => {
    const part = gl.createShader(type)!;
    gl.shaderSource(part, source);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part) ?? "Shader");
    return part;
  };
  const program = (source: string) => {
    const p = gl.createProgram()!;
    const v = shader(gl.VERTEX_SHADER, vertex);
    const f = shader(gl.FRAGMENT_SHADER, source);
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, "grid");
    gl.linkProgram(p);
    gl.deleteShader(v);
    gl.deleteShader(f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) ?? "Link");
    const loc = (id: string) => gl.getUniformLocation(p, id);
    return {
      p,
      screen: loc("screen"),
      center: loc("center"),
      size: loc("size"),
      turn: loc("turn"),
      relief: loc("relief"),
      drape: loc("drape"),
      contact: loc("contact"),
      crop: loc("crop"),
    };
  };
  const material = program(food);
  const positions = [],
    indices = [];
  const columns = 48,
    rows = 16;
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= columns; x++) {
      positions.push(x / columns, y / rows);
      const i = y * (columns + 1) + x;
      if (y < rows && x < columns)
        indices.push(i, i + 1, i + columns + 1, i + columns + 1, i + 1, i + columns + 2);
    }
  }
  const grid = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, grid);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const faces = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  // The 1024 × 2048 texture supports mipmaps to keep fine edges steady in motion.
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const draw = ({ w, h, pieces }: Frame) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(material.p);
    gl.uniform2f(material.screen, w, h);
    for (const part of pieces) {
      if (part.w < 0.1 || part.y < -part.h) continue;
      const [left, top, width, height] = textureRect(part.id);
      gl.uniform4f(
        material.crop,
        left / atlas.width,
        top / atlas.height,
        width / atlas.width,
        height / atlas.height,
      );
      gl.uniform2f(material.center, part.x, part.y);
      gl.uniform2f(material.size, part.w, part.h);
      gl.uniform3f(material.turn, part.pitch, part.yaw, part.roll);
      gl.uniform1f(material.relief, part.id === "bun" ? 0.36 : 0.21);
      gl.uniform1f(material.drape, part.drape);
      gl.uniform1f(material.contact, part.contact);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }
  };
  return {
    draw,
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(grid);
      gl.deleteBuffer(faces);
      gl.deleteProgram(material.p);
    },
  };
}

// Browsers with hardware acceleration switched off keep the same continuous
// trajectories, handoffs, timing and controls, with simpler surface lighting.
function fallback(canvas: HTMLCanvasElement, atlas: HTMLImageElement): Renderer {
  const ctx = canvas.getContext("2d")!;
  const tiles = names.map((name) => {
    const [sx, sy, w, h] = textureRect(name);
    const tile = document.createElement("canvas");
    tile.width = w;
    tile.height = h;
    const cx = tile.getContext("2d")!;
    cx.drawImage(atlas, sx, sy, w, h, 0, 0, w, h);
    return tile;
  });
  function piece(p: Surface, i: number) {
    if (!p.w) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.roll);
    ctx.drawImage(tiles[i], -p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
  return {
    destroy() {},
    draw({ pieces, w, h }) {
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      pieces.forEach(piece);
    },
  };
}

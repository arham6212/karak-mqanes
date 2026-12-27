import { clamp, ease, names, textureRect, type Frame, type Surface } from "./motion";

// Project the food textures onto curved relief meshes. The near edge of
// each bun moves independently of its silhouette as the camera turns.
const vertex = `
attribute vec2 grid;
uniform vec2 screen, center, size;
uniform vec3 turn;
uniform float relief;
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
uniform float contact, light;
varying vec2 uv;
varying float shine;
void main() {
  vec4 color = texture2D(atlas, (crop.xy + uv*crop.zw)*vec2(1.,.75), -.28);
  float shade = 1.0 - contact * .56 * (1.0 - smoothstep(.065,.67,uv.y));
  float glint = smoothstep(.63,.99,color.r) * exp(-pow(abs(uv.x-light)*5.0,2.0));
  color.rgb *= vec3(1.,.983,.956) * (shade + .25*shine);
  color.rgb += vec3(.114,.097,.062) * glint * color.a;
  gl_FragColor = color;
}`;

// Signed distance to the film of cheddar. The stream accelerates, pools on
// the crown, then feeds viscous rivulets with different stopping points.
const cheese = `
precision highp float;
uniform float time, reach;
uniform sampler2D atlas;
varying vec2 uv;
float joinS(float a, float b, float k) {
  float h = clamp(.5+.5*(b-a)/k,0.,1.);
  return mix(b,a,h)-k*h*(1.-h);
}
float drip(vec2 p, float offset, float lean, float len, float thick, float delay) {
  float run = smoothstep(delay,delay+1.11+len,time);
  float end = .079 + len*run;
  float y = clamp(p.y,.05,end);
  float r = thick * (1.-.57*smoothstep(.075,.32,y)+.26*smoothstep(end-.063,end,y));
  r *= 1.0 + .10*sin(43.*y+offset*67.) + .056*sin(81.*y+offset);
  float x = offset + lean*y + .009*sin(y*14.+offset*37.)+.003*sin(31.*y+.53);
  float feed = smoothstep(delay-.16,delay+.18,time);
  return length(p-vec2(x,y)) - r * feed + .12 * (1.-feed);
}
float surface(vec2 p) {
  float rise = smoothstep(.31,1.48,time);
  float w = .018 + .282*sqrt(rise);
  float h = .004 + .068*rise;
  float x = p.x + .007*sin(35.*p.y+1.)+.027*rise;
  float y = p.y - .05*rise - .85*p.x*p.x - .005*sin(53.*x) - .005*cos(31.*x+.8);
  float pool = (length(vec2(x/w,y/h))-1.)*h;
  pool = max(pool, .323-time);
  float a = drip(p,-.21,-.091,.186,.032,1.08);
  float b = drip(p,.123,.084,.418,.051,.85);
  float c = drip(p,-.072,-.037,.30,.042,.73);
  float flow = joinS(joinS(pool,a,.036),b,.06);
  flow = joinS(flow,c,.045);
  flow = joinS(flow,drip(p,-.008,-.02,.103,.017,.95),.032);
  flow = joinS(flow,drip(p,.209,.10,.135,.027,1.38),.033);
  float head = -reach + (reach+.035)*pow(clamp(time/.33,0.,1.),2.);
  float tail = -reach + (reach+.035)*pow(clamp((time-2.04)/.38,0.,1.),2.);
  float sy = clamp(p.y,tail,head);
  float sx = .015*sin(8.*sy - time*6.)+.0013*sin(38.*sy-time*17.);
  float stream = length(p - vec2(sx,sy)) - (.023 - sy*.008 + .002*sin(30.*sy-23.*time));
  stream = max(stream,time-2.46);
  return joinS(flow,stream,.026);
}
void main() {
  vec2 p = vec2((uv.x-.5)*.72,uv.y*(reach+.82)-reach);
  float f = surface(p);
  if (f>.035) discard;
  if (f>.002) {
    float shadow = (1.-smoothstep(.0,.033,f)) * .4 * smoothstep(.023,.11,p.y);
    gl_FragColor = vec4(.085,.021,.001,1.) * shadow;
    return;
  }
  vec2 e = vec2(.0012,0.);
  vec2 grad = vec2(surface(p+e)-surface(p-e),surface(p+e.yx)-surface(p-e.yx))/.0024;
  float lip = exp(min(f,0.)*59.);
  // Sample fine texture from the cheddar on the photographed patty. The
  // highlights follow the moving surface and settle once the pour stops.
  float phase = min(time,2.5) - .25*pow(clamp((time-2.)*2.,0.,1.),2.);
  vec2 coord = vec2(p.x+.003*sin(22.*p.y),p.y-phase*.15);
  vec2 st = abs(fract(coord*vec2(1.55,9.))-.5);
  vec3 fleck = texture2D(atlas,(vec2(.312,.682)+st*vec2(.706,.048))*vec2(1.,.75)).rgb;
  float ripple = sin(46.*p.x+sin(p.y*66.)+sin(phase*4.));
  vec2 slope = vec2(.16*ripple+.12*sin(27.*p.x),.09*cos(p.y*70.-phase*4.));
  slope += (fleck.rg-vec2(.86,.50))*.6;
  vec3 n = normalize(vec3(grad*lip*2.25+slope,1.));
  vec3 key = normalize(vec3(-.58,-.61,.72));
  vec3 rim = normalize(vec3(.85,-.11,.48));
  float sparkle = pow(max(dot(n,key),0.),54.) + .96*pow(max(dot(n,rim),0.),45.);
  float spec = pow(max(dot(n,normalize(vec3(-.42,-.24,1.))),0.),102.);
  float lit = clamp(.53+dot(n,key)*.48-.21*lip,0.,1.);
  vec3 col = mix(vec3(.60,.176,.003),vec3(1.08,.654,.057),lit);
  col = mix(col,fleck,.225) + .12*(fleck.g-.48);
  col += vec3(.92,.83,.68)*(sparkle+.75*spec);
  float alpha = 1.-smoothstep(-.001,.002,f);
  gl_FragColor = vec4(col*alpha,alpha);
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
      contact: loc("contact"),
      light: loc("light"),
      crop: loc("crop"),
      time: loc("time"),
      reach: loc("reach"),
    };
  };
  const material = program(food);
  const fluid = program(cheese);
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
  // WebGL 1 needs power-of-two dimensions for mipmaps. Pad the bottom 512
  // pixels so the sesame seeds and fine lettuce edges don't shimmer in motion.
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 2048, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const draw = ({ t, w, h, d, pieces }: Frame) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(material.p);
    gl.uniform2f(material.screen, w, h);
    for (const part of pieces) {
      if (part.w < 0.1 || part.y < -part.h) continue;
      const [left, top, width, height] = textureRect(part.id);
      gl.uniform4f(material.crop, left / 1024, top / 1536, width / 1024, height / 1536);
      gl.uniform2f(material.center, part.x, part.y);
      gl.uniform2f(material.size, part.w, part.h);
      gl.uniform3f(material.turn, part.pitch, part.yaw, part.roll);
      gl.uniform1f(material.relief, part.id === "bun" ? 0.36 : 0.21);
      gl.uniform1f(material.contact, part.contact);
      gl.uniform1f(material.light, 0.46 + 0.43 * Math.sin(0.87 * t + part.yaw));
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }
    if (t <= 11.19) return;
    const bun = pieces[5];
    const apex = bun.y - 0.48 * bun.h;
    // Once the source has stopped, only shade the area occupied by the burger.
    const reach = t > 13.72 ? 0.12 : apex / d + 0.07;
    gl.useProgram(fluid.p);
    gl.uniform2f(fluid.screen, w, h);
    gl.uniform2f(fluid.center, bun.x, apex + ((0.82 - reach) * d) / 2);
    gl.uniform2f(fluid.size, d * 0.72, d * (0.82 + reach));
    gl.uniform1f(fluid.time, t - 11.19);
    gl.uniform1f(fluid.reach, reach);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };
  return {
    draw,
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(grid);
      gl.deleteBuffer(faces);
      gl.deleteProgram(fluid.p);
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
    draw({ pieces, w, h, t, d }) {
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      pieces.forEach(piece);
      const s = t - 11.19;
      if (s <= 0) return;
      const { x, y, h: height } = pieces[5];
      ctx.save();
      ctx.translate(x, y - 0.47 * height);
      ctx.scale(d, d);
      ctx.lineCap = "round";
      function ribbon(x: number, y: number, bottom: number, r: number) {
        const glow = ctx.createLinearGradient(x - r, 0, x + r, 0);
        glow.addColorStop(0, "#b05b12");
        glow.addColorStop(0.3, "#ffd376");
        glow.addColorStop(0.6, "#ffb127");
        glow.addColorStop(1, "#d07812");
        ctx.strokeStyle = glow;
        ctx.lineWidth = r * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, bottom);
        ctx.stroke();
      }
      const above = -(y / d + 0.2);
      if (s < 2.44)
        ribbon(0, above * (1 - clamp((s - 2.04) / 0.4) ** 2), above * (1 - clamp(s / 0.33) ** 2), 0.021);
      const spread = ease(s, 0.29, 1.28);
      if (spread) {
        ctx.fillStyle = "#f8ad32";
        ctx.beginPath();
        ctx.ellipse(0, 0.052 * spread, 0.247 * spread, 0.088 * spread, 0, 0, 2 * Math.PI);
        ctx.fill();
        const drip = ease(s, 0.8, 2.42);
        if (drip) {
          ribbon(-0.15, 0.088, 0.09 + drip * 0.38, 0.036 * drip);
          ribbon(0.132, 0.065, 0.08 + drip * 0.5, 0.044 * drip);
        }
      }
      ctx.restore();
    },
  };
}

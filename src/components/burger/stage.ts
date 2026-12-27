import { clamp, ease, mix, type Frame } from "./motion";

const sources = ["stage", "ingredients", "squeeze-bottle", "pickle", "onion-ring", "range"];
let loading: Promise<HTMLImageElement[]> | undefined;
export function prepareBurger() {
  return (loading ??= Promise.all(
    sources.map(async (name) => {
      const img = new Image();
      img.src = "/burger-story/" + name + ".webp";
      await img.decode();
      return img;
    }),
  ).catch((error) => {
    loading = undefined;
    throw error;
  }));
}

// Sampling by index rather than frame count keeps every crumb on its own
// trajectory, even if the viewer scrubs backwards or resizes the window.
const random = (n: number) => Math.abs(Math.sin(n * 535.33 + 23.412) * 415.753) % 1;

function spout(ctx: CanvasRenderingContext2D, bottle: HTMLImageElement, f: Frame) {
  const { t, d, x, y, h } = f;
  if (t < 3.55 || t > 6.13) return;
  const enter = ease(t, 3.55, 4.25) * (1 - ease(t, 5.52, 6.13));
  const off = (u: number) => d * 0.088 * Math.sin(6.24 * (u - 4.51)) * ease(u, 4.12, 4.5);
  const tip = mix(-0.12 * d, y - 0.873 * d, enter) + 0.026 * d * Math.sin(6 * t);
  ctx.save();
  ctx.translate(x + off(t), tip);
  ctx.rotate((1 - enter) * 0.42 + 0.033 * Math.cos(6.24 * (t - 4.51)));
  const bh = Math.max(0.85 * d, 0.46 * h);
  const bw = (bh * bottle.width) / bottle.height;
  ctx.drawImage(bottle, -bw * 0.5, -bh, bw, bh);
  ctx.restore();
  if (t < 4.08 || t > 5.6) return;

  const gap = y - 0.49 * d - tip;
  const start = clamp((t - 5.36) / 0.24) ** 2;
  const end = clamp((t - 4.08) / 0.188) ** 2;
  const width = 0.039 * d * (1 - 0.75 * start);
  ctx.save();
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const q = mix(start, end, i / 24);
    ctx.lineTo(x + off(t - q * 0.21) + q * d * 0.009 * Math.sin(18 * q - 13 * t), tip + gap * q - 1);
  }
  for (const [color, scale, dx] of [
    ["#b05a1c", 1, 0],
    ["#f59647", 0.84, -0.06],
    ["#ffbb7c", 0.54, -0.17],
    ["#ffdfac", 0.17, -0.26],
  ] as const) {
    ctx.save();
    ctx.translate(width * dx, 0);
    ctx.strokeStyle = color;
    ctx.lineWidth = width * scale;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function scatter(ctx: CanvasRenderingContext2D, images: HTMLImageElement[], f: Frame) {
  const { x, y, d, t } = f;
  for (let i = 0; i < 6; i++) {
    const age = (t - 4.46 - i * 0.097) / 1.31;
    if (age < 0 || age > 1) continue;
    const side = i % 2 ? -1 : 1;
    const z = 0.23 * Math.sin(age * Math.PI) * Math.cos(i * 2.4);
    const scale = 1 / (1 - z);
    const dx = side * (0.16 + age * (1.03 + 0.95 * random(i))) * scale;
    const dy = -0.345 - age * (1 - age) * (2.22 + random(i + 7)) + age ** 2 * 0.57;
    const img = images[i % 3 === 0 || i === 5 ? 4 : 3];
    const w = d * (0.145 + random(11 + i) * 0.084) * scale;
    const spin = i + age * 4;
    const projected = Math.sqrt(Math.cos(spin) ** 2 + 0.059);
    ctx.save();
    ctx.translate(x + dx * d, y + dy * d);
    ctx.rotate(side * (age * 3.2 + i));
    ctx.globalAlpha = 1 - ease(age, 0.77, 0.95);
    ctx.drawImage(img, -w / 2, -w * projected * 0.38, w, w * projected * 0.76);
    ctx.restore();
  }
}

function flecks(ctx: CanvasRenderingContext2D, f: Frame) {
  const { t, x, y, d, w, h, land } = f;
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const age = (random(i) + t * (0.028 + random(i + 10) * 0.045)) % 1;
    const size = (0.5 + random(i * 4.3) * 1.55) * Math.min(h / 820, 1.2);
    ctx.globalAlpha = (1 - land) * Math.sin(age * Math.PI) * random(i + 23) * 0.65;
    ctx.fillStyle = i % 3 ? "#ffb45b" : "#ffe9ac";
    ctx.beginPath();
    ctx.arc(
      w * (0.12 + 0.76 * random(i + 3.2)) + 0.042 * w * Math.sin(4 * age + i),
      y - age * h * 0.8,
      size,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  for (const event of [1.28, 2.57, 4.7, 10.77]) {
    const burst = event === 4.7;
    const time = (t - event) / (burst ? 1.72 : 0.94);
    if (time < 0 || time > 1) continue;
    for (let i = 0; i < (burst ? 98 : 40); i++) {
      const q = time * 1.3 - random(i) * 0.27;
      if (q < 0 || q > 1) continue;
      const speed = random(i + 8.2);
      const z = 0.7 + random(i + 43);
      const dx = (i % 2 ? -1 : 1) * ((burst ? 0.09 : 0.28) + q * z * (0.13 + random(i + 54) * 0.8));
      const dy = (burst ? -0.43 : -0.177) - q * (1 - q) * (burst ? 3.6 : 1.35) * speed + q * q * 0.62;
      const sz = (0.002 + 0.004 * random(11 + i)) * d * z;
      ctx.fillStyle = burst ? "#f9973d" : i % 3 ? "#f8c369" : "#c06826";
      ctx.globalAlpha = 0.9 * (1 - ease(q, 0.6, 0.88));
      ctx.beginPath();
      ctx.ellipse(x + dx * d, y + dy * d, sz * 1.6, sz * 0.75, i + q * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawStage(ctx: CanvasRenderingContext2D, images: HTMLImageElement[], frame: Frame) {
  const { w, h, d, t, x, y, land, plateW, plateH, plateY, phone } = frame;
  ctx.setTransform(ctx.canvas.width / w, 0, 0, ctx.canvas.height / h, 0, 0);
  ctx.fillStyle = "#0d0906";
  ctx.fillRect(0, 0, w, h);
  const stageWidth = Math.max(w, h * 1.777) * (1 + 0.068 * ease(t, 0, 5) - 0.045 * ease(t, 5, 7));
  const stageHeight = stageWidth / 1.777;
  const floor = h * (phone ? 0.768 : 0.825);
  ctx.globalAlpha = 1 - land;
  if (land < 1)
    ctx.drawImage(images[0], (w - stageWidth) / 2, floor - stageHeight * 0.846, stageWidth, stageHeight);
  if (land > 0) {
    ctx.globalAlpha = ease(land, 0, 0.97);
    ctx.drawImage(images[5], (w - plateW) / 2, plateY, plateW, plateH);
    // Extend the studio darkness into the unused space around the wide shot.
    const shade = ctx.createLinearGradient(0, plateY, 0, plateY + plateH);
    shade.addColorStop(0, "#0d0906");
    shade.addColorStop(0.29, "rgba(13,9,6,0)");
    shade.addColorStop(0.87, "rgba(13,9,6,0)");
    shade.addColorStop(1, "#0d0906");
    ctx.fillStyle = shade;
    ctx.fillRect(0, plateY - 1, w, plateH + 2);
    if (plateW < w) {
      const left = (w - plateW) / 2;
      const sides = ctx.createLinearGradient(left, 0, w - left, 0);
      sides.addColorStop(0, "#0d0906");
      sides.addColorStop(0.04, "rgba(13,9,6,0)");
      sides.addColorStop(0.96, "rgba(13,9,6,0)");
      sides.addColorStop(1, "#0d0906");
      ctx.fillStyle = sides;
      ctx.fillRect(0, 0, w, h);
    }
  }
  ctx.globalAlpha = 1;
  // Soft pool of light, long cast shadow and a tight contact patch.
  ctx.save();
  ctx.translate(x, floor * (1 - land) + land * (plateY + 0.838 * plateH));
  ctx.scale(d, d);
  ctx.globalAlpha = 1 - 0.82 * Math.sin(Math.PI * land);
  for (const [dx, sy, rx, ry, strength] of [
    [-0.18, -0.004, 0.96, 0.099, 0.66],
    [0, -0.019, 0.584, 0.069, 1],
  ]) {
    ctx.save();
    ctx.translate(dx, sy);
    ctx.scale(rx, ry);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, "rgba(0,0,0," + strength + ")");
    shadow.addColorStop(0.54, "rgba(0,0,0," + strength * 0.9 + ")");
    shadow.addColorStop(1, "transparent");
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  ctx.restore();
  flecks(ctx, frame);
  spout(ctx, images[2], frame);
  scatter(ctx, images, frame);
}

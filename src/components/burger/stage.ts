import { clamp, ease, mix, type BurgerRecipe, type Frame } from "./motion";

const images = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string) {
  const cached = images.get(src);
  if (cached) return cached;
  const img = new Image();
  img.src = src;
  const ready = img.decode().then(() => img).catch((error) => {
    images.delete(src);
    throw error;
  });
  images.set(src, ready);
  return ready;
}

export function prepareBurger(recipe: BurgerRecipe) {
  return Promise.all([
    "/burger-story/stage.webp",
    recipe.atlas,
    "/burger-story/squeeze-bottle.webp",
    "/burger-story/pickle.webp",
    `/burger-story/${recipe.garnish}.webp`,
    "/burger-story/box.webp",
    "/brand/logos/logo-new-black.png",
    "/brand/logos/logo-new-white.png",
    "/brand/motifs/hubara-bird-motif.png",
  ].map(loadImage));
}

// Sampling by index rather than frame count keeps every crumb on its own
// trajectory, even if the viewer scrubs backwards or resizes the window.
const random = (n: number) => Math.abs(Math.sin(n * 535.33 + 23.412) * 415.753) % 1;

function spout(ctx: CanvasRenderingContext2D, images: HTMLImageElement[], f: Frame) {
  const { t, d, x, y, stageH: h } = f;
  const bottle = images[2];
  if (t < 3.17 || t > 6.13) return;
  const enter = ease(t, 3.17, 4.25) * (1 - ease(t, 5.52, 6.13));
  const off = (u: number) => d * 0.088 * Math.sin(6.24 * (u - 4.51)) * ease(u, 4.12, 4.5);
  const tip = mix(-0.12 * d, y - 0.797 * d, enter) + 0.026 * d * Math.sin(6 * t);
  ctx.save();
  ctx.translate(x + off(t), tip);
  ctx.rotate((1 - enter) * 0.42 + 0.033 * Math.cos(6.24 * (t - 4.51)));
  const bh = Math.max(0.84 * d, 0.435 * h);
  const bw = (bh * bottle.width) / bottle.height;
  ctx.drawImage(bottle, -bw * 0.5, -bh, bw, bh);
  ctx.globalAlpha = 0.95;
  ctx.drawImage(images[7], 108, 96, 488, 214, -bw * 0.451, -bh * 0.447, bw * 0.902, bw * 0.396);
  ctx.restore();
  if (t < 4.08 || t > 5.6) return;

  const sauce = f.pieces.find((piece) => piece.id === "sauce")!;
  const gap = sauce.y + 0.013 * d - tip;
  const start = clamp((t - 5.36) / 0.24) ** 2;
  const end = clamp((t - 4.08) / 0.188) ** 2;
  const width = 0.034 * d * (1 - 0.75 * start);
  ctx.save();
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const q = mix(start, end, i / 24);
    ctx.lineTo(x + off(t - q * 0.21) + q * d * 0.009 * Math.sin(18 * q - 13 * t), tip + gap * q - 1);
  }
  const [edge, body, light, highlight] = f.sauceColors;
  for (const [color, scale, dx] of [
    [edge, 1, 0],
    [body, 0.84, -0.06],
    [light, 0.54, -0.17],
    [highlight, 0.17, -0.26],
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
    const clearTitle = f.phone ? 1 : ease((x + dx * d) / f.w, 0.275, 0.396);
    ctx.globalAlpha = (1 - ease(age, 0.77, 0.95)) * clearTitle;
    ctx.drawImage(img, -w / 2, -w * projected * 0.38, w, w * projected * 0.76);
    ctx.restore();
  }
}

function flecks(ctx: CanvasRenderingContext2D, f: Frame) {
  const { t, x, y, d, w, h, lift } = f;
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const age = (random(i) + t * (0.028 + random(i + 10) * 0.045)) % 1;
    const size = (0.5 + random(i * 4.3) * 1.55) * Math.min(h / 820, 1.2);
    ctx.globalAlpha = (1 - lift) * Math.sin(age * Math.PI) * random(i + 23) * 0.65;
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
  for (const event of [0.53, 1.24, 4.7, 6.74, 11.43]) {
    const burst = event === 4.7;
    const time = (t - event) / (burst ? 1.72 : 0.94);
    if (time < 0 || time > 1) continue;
    for (let i = 0; i < (burst ? 48 : 22); i++) {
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

function shadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  opacity: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width, height);
  ctx.globalAlpha = opacity;
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, "#0a0501");
  gradient.addColorStop(0.48, "rgba(6,3,0,.92)");
  gradient.addColorStop(1, "rgba(6,3,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function drawStage(ctx: CanvasRenderingContext2D, images: HTMLImageElement[], frame: Frame) {
  const { w, h, t, x, y, d, floor, lift, settle, slide, boxX, boxY, boxW, focalX } = frame;
  ctx.setTransform(ctx.canvas.width / w, 0, 0, ctx.canvas.height / h, 0, 0);
  ctx.fillStyle = "#0d0906";
  ctx.fillRect(0, 0, w, h);
  const stageWidth = Math.max(focalX * 2, h * 1.777) * (1 + 0.051 * ease(t, 0, 5) - 0.045 * ease(t, 5, 8));
  const stageHeight = stageWidth / 1.777;
  ctx.drawImage(images[0], focalX - stageWidth / 2, floor - stageHeight * 0.846, stageWidth, stageHeight);
  const shade = ctx.createLinearGradient(0, 0, w, 0);
  shade.addColorStop(0, "#0d0906");
  shade.addColorStop(0.14, "#0d0906");
  shade.addColorStop(0.5, "rgba(13,9,6,0)");
  ctx.globalAlpha = clamp((focalX / w - 0.5) / 0.12);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  const horizon = ctx.createLinearGradient(0, floor + 0.035 * h, 0, floor + 0.147 * h);
  horizon.addColorStop(0, "rgba(13,9,6,0)");
  horizon.addColorStop(1, "#0d0906");
  ctx.fillStyle = horizon;
  ctx.fillRect(0, floor + 0.035 * h, w, h);
  const light = (1 - lift) * (1 - 0.72 * clamp((floor - frame.pieces[0].y - 0.105 * d) / (0.25 * h)));
  shadow(ctx, x - 0.14 * d, floor, 0.91 * d, 0.107 * d, light * 0.66);
  shadow(ctx, x, floor - 0.01 * d, 0.576 * d, 0.065 * d, light);
  flecks(ctx, frame);
  spout(ctx, images, frame);
  scatter(ctx, images, frame);
  if (slide > 0) {
    shadow(ctx, boxX, boxY, boxW * 0.82, boxW * 0.082, 0.93);
    shadow(ctx, boxX, boxY - 0.004 * boxW, boxW * 0.68, boxW * 0.025, 0.86);
    // Rear wall and inside of the tray, behind the burger.
    ctx.drawImage(
      images[5],
      25,
      1070,
      970,
      409,
      boxX - boxW * 0.5,
      boxY - boxW * 0.422,
      boxW,
      boxW * 0.422,
    );
    shadow(ctx, boxX, boxY - boxW * 0.211, boxW * 0.4, boxW * 0.1, 0.22 + 0.65 * settle);
  }
}

// Front lip, lid and wordmark share one transform so they stay registered
// even while the cover is moving, rotating or being scrubbed backwards.
export function drawCover(ctx: CanvasRenderingContext2D, images: HTMLImageElement[], frame: Frame) {
  const { w, h, boxW, boxX, boxY, lid, lidY, slide } = frame;
  ctx.setTransform(ctx.canvas.width / w, 0, 0, ctx.canvas.height / h, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (slide === 0) return;
  ctx.save();
  ctx.translate(boxX, boxY);
  ctx.scale(boxW, boxW);
  ctx.drawImage(images[5], 25, 1289, 970, 190, -0.5, -0.196, 1, 0.196);
  if (lid > 0) {
    const gap = (boxY - lidY) / boxW - 0.165;
    const shadow = ctx.createLinearGradient(0, -0.18, 0, -0.08);
    shadow.addColorStop(0, "rgba(75,35,0,.55)");
    shadow.addColorStop(1, "rgba(75,35,0,0)");
    ctx.fillStyle = shadow;
    ctx.globalAlpha = 1 - ease(gap, 0, 0.19);
    ctx.fillRect(-0.494, -0.18, 0.988, 0.11);
    ctx.globalAlpha = 1;
    ctx.translate(0, (lidY - boxY) / boxW);
    ctx.rotate(-0.06 * (1 - lid));
    ctx.drawImage(images[5], 23, 80, 974, 520, -0.514, -0.58, 1.028, 0.58);
    ctx.globalCompositeOperation = "multiply";
    // Mirror the brand's houbara at the two folds. The print moves with the lid.
    ctx.save();
    ctx.beginPath();
    ctx.rect(-0.497, -0.271, 0.994, 0.258);
    ctx.clip();
    ctx.globalAlpha = 0.43;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.drawImage(images[8], 0.294, -0.255, 0.291, 0.348);
      ctx.restore();
    }
    ctx.restore();
    ctx.globalAlpha = 0.91;
    ctx.drawImage(images[6], 108, 96, 488, 214, -0.222, -0.259, 0.444, 0.195);
    // The falcon emblem printed in perspective on the top panel.
    ctx.drawImage(images[6], 241, 97, 178, 170, -0.167, -0.51, 0.334, 0.136);
  }
  ctx.restore();
}

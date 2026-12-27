import {
  COFFEE_BEANS,
  ICE_CUBES,
  clamp,
  ease,
  easeOutCubic,
  mix,
  type LatteFrame,
} from "./motion";

const cache = new Map<string, Promise<HTMLImageElement>>();
function loadImg(src: string): Promise<HTMLImageElement> {
  const hit = cache.get(src);
  if (hit) return hit;
  const im = new Image();
  im.src = src;
  const p = im
    .decode()
    .then(() => im)
    .catch((err) => {
      cache.delete(src);
      throw err;
    });
  cache.set(src, p);
  return p;
}

export const LATTE_ASSETS = [
  "/spanish-latte/stage.webp",            // 0: sunlit cream travertine backdrop
  "/spanish-latte/coffee-bean.webp",      // 1: specialty arabica bean
  "/spanish-latte/ice-cube.webp",         // 2: crystal barista ice cube
  "/spanish-latte/portafilter.webp",      // 3: brushed steel double-spout portafilter
  "/spanish-latte/espresso-pitcher.webp", // 4: glass carafe with espresso + crema
  "/spanish-latte/milk-pitcher.webp",     // 5: matte ivory stoneware milk pitcher
  "/brand/logos/logo-new-black.png",      // 6: official Karak Mqanes black logo
  "/spanish-latte/formats-sheet.webp",    // 7: pre-warm 2x2 formats sheet
  "/spanish-latte/latte-hero-glass.webp", // 8: REAL photorealistic layered iced Spanish Latte (620x1020)
  "/spanish-latte/empty-glass.webp",      // 9: REAL photorealistic empty optical glass (620x1020)
  "/spanish-latte/condensed-milk.webp",   // 10: REAL photorealistic condensed milk beaker (580x542)
] as const;

export function prepareLatte() {
  return Promise.all(LATTE_ASSETS.map(loadImg));
}

// Reusable offscreen buffer for organic top-down photographic espresso reveal mask
let fxCanvas: HTMLCanvasElement | null = null;
let fxCtx: CanvasRenderingContext2D | null = null;
function getFx(w: number, h: number) {
  const iw = Math.max(1, Math.round(w));
  const ih = Math.max(1, Math.round(h));
  if (!fxCanvas) {
    fxCanvas = document.createElement("canvas");
    fxCtx = fxCanvas.getContext("2d");
  }
  if (fxCanvas.width !== iw || fxCanvas.height !== ih) {
    fxCanvas.width = iw;
    fxCanvas.height = ih;
  }
  return { c: fxCanvas, g: fxCtx! };
}

// Exact measured interior glass trapezoid matching latte-hero-glass.webp (620x1020)
const GLASS_ASPECT = 620 / 1020; // 0.6078

function traceGlassInterior(
  ctx: CanvasRenderingContext2D,
  drawX: number,
  drawY: number,
  drawW: number,
  drawH: number,
  insetFrac = 0.025
) {
  // Measurements from sharp profile of 620x1020 latte-hero-glass.webp:
  // top rim at y=0.05 (x0=48, x1=573 -> 0.077..0.924)
  // heel top at y=0.895 (x0=120, x1=499 -> 0.194..0.805)
  const yTop = drawY + drawH * 0.055;
  const yBot = drawY + drawH * 0.892;
  const xTL = drawX + drawW * (0.079 + insetFrac);
  const xTR = drawX + drawW * (0.921 - insetFrac);
  const xBL = drawX + drawW * (0.198 + insetFrac);
  const xBR = drawX + drawW * (0.802 - insetFrac);
  const r = drawW * 0.02;
  ctx.beginPath();
  ctx.moveTo(xTL, yTop);
  ctx.lineTo(xTR, yTop);
  ctx.lineTo(xBR, yBot - r);
  ctx.quadraticCurveTo(xBR, yBot, xBR - r, yBot);
  ctx.lineTo(xBL + r, yBot);
  ctx.quadraticCurveTo(xBL, yBot, xBL, yBot - r);
  ctx.closePath();
}

function drawContactShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
  g.addColorStop(0, `rgba(42, 26, 14, ${clamp(alpha).toFixed(3)})`);
  g.addColorStop(0.55, `rgba(60, 38, 22, ${(clamp(alpha) * 0.36).toFixed(3)})`);
  g.addColorStop(1, "rgba(60, 38, 22, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStream(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  width: number,
  colors: [string, string, string, string],
  wobblePhase: number
) {
  const sway = Math.sin(wobblePhase * 5.2) * width * 0.45;
  const midY = mix(y0, y1, 0.52);
  ctx.save();
  ctx.lineCap = "round";
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + sway, mix(y0, midY, 0.65), x1 - sway * 0.5, mix(midY, y1, 0.55), x1, y1);
  };
  for (const [color, scale, dx] of [
    [colors[0], 1, 0],
    [colors[1], 0.8, -0.05],
    [colors[2], 0.46, -0.14],
    [colors[3], 0.18, -0.22],
  ] as const) {
    ctx.save();
    ctx.translate(width * dx, 0);
    path();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, width * scale);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawLatteScene(
  ctx: CanvasRenderingContext2D,
  imgs: HTMLImageElement[],
  f: LatteFrame
) {
  const { w, h, t, glassX, glassBottomY, glassTopW, glassBotW, glassH } = f;
  const dpr = ctx.canvas.width / w;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 1. Sunlit travertine & warm cream plaster studio backdrop
  const stageImg = imgs[0];
  const coverScale = Math.max(w / stageImg.width, h / stageImg.height) * (1 + f.shopDissolve * 0.055);
  const sw = stageImg.width * coverScale;
  const sh = stageImg.height * coverScale;
  const sx = (w - sw) / 2;
  const sy = (h - sh) / 2 + (f.phone ? h * 0.04 : 0);

  ctx.fillStyle = "#faf6f3";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  if (f.shopDissolve > 0.02) {
    ctx.filter = `blur(${(f.shopDissolve * 3.5).toFixed(1)}px)`;
  }
  ctx.drawImage(stageImg, sx, sy, sw, sh);
  ctx.restore();

  // Gentle soft morning wash overlay for razor-sharp display typography
  const wash = ctx.createLinearGradient(0, 0, 0, h * 0.48);
  wash.addColorStop(0, "rgba(250, 246, 243, 0.50)");
  wash.addColorStop(1, "rgba(250, 246, 243, 0)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h * 0.48);

  if (f.shopDissolve > 0.01) {
    ctx.fillStyle = `rgba(250, 246, 243, ${(f.shopDissolve * 0.34).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Normalized canvas rectangle for BOTH real studio glasses (620x1020)
  // Bottom visible glass edge sits at y=0.980 inside the 1020px canvas.
  const drawH = glassH / 0.96;
  const drawW = drawH * GLASS_ASPECT;
  const drawX = glassX - drawW / 2;
  const drawY = glassBottomY - drawH * 0.98;
  const emptyGlass = imgs[9];
  const heroLatte = imgs[8];
  const cmBeaker = imgs[10];

  // Key vertical landmarks inside drawY..drawY+drawH (from sharp measurements)
  const yHeelTop = drawY + drawH * 0.892;
  const yCondTopFull = drawY + drawH * 0.748;
  const yMilkMaxTop = drawY + drawH * 0.165;
  const yCondTop = mix(yHeelTop, yCondTopFull, f.condensedLevel);
  const iceDisplace = f.iceDropCount.reduce((sum, p) => sum + ease(p, 0.45, 0.9), 0) * drawH * 0.018;
  const milkHeight = (yCondTopFull - yMilkMaxTop) * 0.80 * f.milkLevel + iceDisplace;
  const yLiquidTop = f.milkLevel > 0.005 ? Math.max(yMilkMaxTop, yCondTop - milkHeight) : yCondTop;

  // 2. Orbiting specialty arabica coffee beans (Beat 1) — clamped inside phone margins!
  if (f.beansVis > 0.01) {
    const beanImg = imgs[1];
    COFFEE_BEANS.forEach((b, i) => {
      const rawBx = glassX + b.x * glassH * (f.phone ? 0.42 : 0.56) + Math.sin(t * 0.7 + b.phase) * glassH * 0.025;
      const bx = f.phone ? clamp(rawBx, 26, w - 26) : rawBx;
      const by = glassBottomY - glassH * 0.65 + b.y * glassH * 0.44 + Math.cos(t * 0.8 + b.phase) * glassH * 0.032;
      const bw = glassH * b.scale * (f.phone ? 0.82 : 1);
      const bh = (bw * beanImg.height) / beanImg.width;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(b.rot + Math.sin(t * 0.5 + i) * 0.16);
      ctx.globalAlpha = f.beansVis * (0.72 + 0.25 * Math.sin(b.phase));
      ctx.shadowColor = "rgba(42, 26, 14, 0.16)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.drawImage(beanImg, -bw / 2, -bh / 2, bw, bh);
      ctx.restore();
    });
  }

  // 3. Soft realistic directional contact shadow grounded onto travertine slab
  drawContactShadow(ctx, glassX + glassBotW * 0.16, glassBottomY + glassH * 0.004, glassBotW * 0.82, glassBotW * 0.145, 0.24);
  drawContactShadow(ctx, glassX, glassBottomY + glassH * 0.002, glassBotW * 0.56, glassBotW * 0.088, 0.34);

  // 4. REAL EMPTY OPTICAL BOROSILICATE GLASS (base layer during Beats 1–2, fades cleanly as hero photo fills!)
  const emptyAlpha = 1 - ease(f.marble, 0.75, 1.0);
  if (emptyAlpha > 0.01) {
    const emptyW = drawW * 1.065; // exact wall-width registration with latte-hero-glass
    const emptyX = glassX - emptyW / 2;
    ctx.save();
    ctx.globalAlpha = emptyAlpha;
    ctx.drawImage(emptyGlass, emptyX, drawY, emptyW, drawH);
    ctx.restore();
  }

  // 5. CONTINUOUS LAYERED FILL INSIDE THE REAL GLASS INTERIOR (clipped to exact measured trapezoid)
  const iceImg = imgs[2];
  ctx.save();
  traceGlassInterior(ctx, drawX, drawY, drawW, drawH, 0.014);
  ctx.clip();

  // 5a. Cold whole milk body (photorealistic cream color sampled directly from latte-hero-glass rows 550–760!)
  if (f.milkLevel > 0.005 && f.marble < 0.995) {
    const milkGrad = ctx.createLinearGradient(drawX, yLiquidTop, drawX + drawW, yCondTopFull);
    milkGrad.addColorStop(0, "#e6dfd4");
    milkGrad.addColorStop(0.28, "#f7f3eb");
    milkGrad.addColorStop(0.68, "#ede6d8");
    milkGrad.addColorStop(1, "#dfd6c4");
    ctx.fillStyle = milkGrad;
    ctx.fillRect(drawX, yLiquidTop, drawW, yCondTopFull - yLiquidTop + 14);
  }

  // 5b. Dense glossy REAL sweetened condensed milk base (cropped directly from real latte-hero-glass bottom band!)
  if (f.condensedLevel > 0.005 && f.marble < 0.995) {
    ctx.save();
    ctx.beginPath();
    const wave = Math.sin(t * 2.2) * 2.5 * (1 - ease(f.milkLevel, 0, 0.5));
    ctx.moveTo(drawX, yCondTop + 3);
    ctx.quadraticCurveTo(glassX, yCondTop - 4 + wave, drawX + drawW, yCondTop + 3);
    ctx.lineTo(drawX + drawW, drawY + drawH);
    ctx.lineTo(drawX, drawY + drawH);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(heroLatte, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // 5c. Real crystal ice cubes dropping & bobbing cleanly inside cold milk (softly hand off to heroLatte photo ice!)
  const dynamicIceFade = 1 - ease(f.marble, 0.35, 0.85);
  if (dynamicIceFade > 0.01) {
    ICE_CUBES.forEach((cube, i) => {
      const p = f.iceDropCount[i];
      if (p <= 0.001) return;
      const bounce = p < 0.72 ? 0 : Math.sin((p - 0.72) * 20) * Math.exp(-(p - 0.72) * 10) * glassH * 0.022;
      const targetY = mix(yHeelTop, yMilkMaxTop, cube.targetY) + bounce + Math.sin(t * 1.4 + cube.bobPhase) * glassH * 0.006;
      const startY = drawY - glassH * 0.25;
      const dropEase = easeOutCubic(p, 0, 0.72);
      const cy = mix(startY, targetY, dropEase);
      const cx = glassX + cube.x * glassTopW * 0.68;
      const size = glassTopW * cube.scale;
      const rot = cube.baseRot + (1 - dropEase) * (i % 2 ? 0.9 : -0.9) + Math.sin(t * 1.1 + cube.bobPhase) * 0.04;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.globalAlpha = clamp(p * 3) * 0.88 * dynamicIceFade;
      ctx.drawImage(iceImg, -size / 2, -size / 2, size, size);
      ctx.restore();
    });
  }

  // 5d. Above-rim segments of pouring streams are drawn OUTSIDE clip() so streams ALWAYS stay unbroken from spout lip to glass!
  // Inside-glass continuation for Beat 2 streams (drawn behind front glass rim & falcon logo)
  if (f.milkPitcherIn > 0.01 && f.condensedStream > 0.01) {
    const bw = glassTopW * (f.phone ? 0.84 : 1.18);
    const bh = (bw * cmBeaker.height) / cmBeaker.width;
    const tilt = -(f.condensedStream * 0.64);
    const restX = glassX + glassTopW * (f.phone ? 0.58 : 0.88);
    const restY = glassBottomY - glassH * (f.phone ? 0.96 : 1.12);
    const bx = mix(w + bw * 0.6, restX, f.milkPitcherIn);
    const by = restY - f.condensedStream * glassH * 0.03;
    const lx = -bw * 0.481, ly = -bh * 0.282;
    const spoutX = bx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
    const spoutY = by + lx * Math.sin(tilt) + ly * Math.cos(tilt);
    drawStream(
      ctx,
      spoutX,
      spoutY,
      glassX,
      mix(spoutY, Math.min(yHeelTop - 2, yCondTop + 4), f.condensedStream),
      glassTopW * 0.072,
      ["#c9a66b", "#e9cd99", "#f6e3bc", "#fff8e7"],
      t
    );
  }
  if (f.milkPitcherIn > 0.01 && f.milkStream > 0.01) {
    const pImg = imgs[5];
    const pw = glassTopW * (f.phone ? 0.84 : 1.24);
    const ph = (pw * pImg.height) / pImg.width;
    const tilt = -(f.milkStream * 0.68);
    const restX = glassX + glassTopW * (f.phone ? 0.58 : 0.92);
    const restY = glassBottomY - glassH * (f.phone ? 0.94 : 1.12);
    const px = mix(w + pw * 0.6, restX, f.milkPitcherIn);
    const py = restY - f.milkStream * glassH * 0.03;
    const lx = -pw * 0.489, ly = -ph * 0.428;
    const spoutX = px + lx * Math.cos(tilt) - ly * Math.sin(tilt);
    const spoutY = py + lx * Math.sin(tilt) + ly * Math.cos(tilt);
    drawStream(
      ctx,
      spoutX,
      spoutY,
      glassX,
      mix(spoutY, yLiquidTop + 6, f.milkStream),
      glassTopW * 0.058,
      ["#d9d2c6", "#f0ebe1", "#faf7f2", "#ffffff"],
      t * 1.2
    );
  }

  // Subtle milk meniscus highlight before espresso pours
  if (f.milkLevel > 0.02 && f.marble < 0.35) {
    const curFrac = clamp((yHeelTop - yLiquidTop) / (yHeelTop - yMilkMaxTop));
    const curW = mix(glassBotW, glassTopW, curFrac) * 0.92;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.78 * (1 - f.marble * 2.8)).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, glassTopW * 0.012);
    ctx.beginPath();
    ctx.ellipse(glassX, yLiquidTop, curW * 0.49, Math.max(2.5, glassTopW * 0.028), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 5e. REAL PHOTOREALISTIC ICED SPANISH LATTE CASCADE (organic wavy top-down feathered reveal of latte-hero-glass.webp!)
  if (f.marble > 0.005) {
    if (f.marble >= 0.992) {
      ctx.drawImage(heroLatte, drawX, drawY, drawW, drawH);
    } else {
      const fx = getFx(drawW * dpr, drawH * dpr);
      const fw = fx.c.width, fh = fx.c.height;
      const fg = fx.g;
      fg.setTransform(1, 0, 0, 1, 0, 0);
      fg.clearRect(0, 0, fw, fh);

      // Draw full hero photo
      fg.globalCompositeOperation = "source-over";
      fg.drawImage(heroLatte, 0, 0, fw, fh);

      // Mask with organic multi-lobe cascading espresso wave flowing smoothly top -> bottom!
      fg.globalCompositeOperation = "destination-in";
      const frontY = fh * mix(0.06, 1.08, f.marble);
      const grad = fg.createLinearGradient(0, frontY - fh * 0.14, 0, frontY + fh * 0.04);
      grad.addColorStop(0, "rgba(0,0,0,1)");
      grad.addColorStop(0.68, "rgba(0,0,0,0.92)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      fg.fillStyle = grad;
      fg.beginPath();
      fg.moveTo(0, 0);
      fg.lineTo(fw, 0);
      fg.lineTo(fw, frontY);
      const steps = 16;
      for (let i = steps; i >= 0; i--) {
        const u = i / steps;
        const lobe =
          Math.sin(u * Math.PI * 3.0 + t * 1.1) * fh * 0.042 +
          Math.cos(u * Math.PI * 5.0 - t * 0.7) * fh * 0.022;
        fg.lineTo(u * fw, frontY + lobe * Math.sin(f.marble * Math.PI));
      }
      fg.closePath();
      fg.fill();
      fg.globalCompositeOperation = "source-over";

      ctx.drawImage(fx.c, drawX, drawY, drawW, drawH);
    }
  }

  // Ice cubes mid-air above the rim before splashing into milk
  ICE_CUBES.forEach((cube, i) => {
    const p = f.iceDropCount[i];
    if (p <= 0.001 || p >= 0.45) return;
    const startY = drawY - glassH * 0.3;
    const rimY = drawY + drawH * 0.07;
    const cy = mix(startY, rimY, easeOutCubic(p, 0, 0.45));
    const cx = glassX + cube.x * glassTopW * 0.68;
    const size = glassTopW * cube.scale;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(cube.baseRot + (1 - p) * (i % 2 ? 1.1 : -1.1));
    ctx.globalAlpha = clamp(p * 4);
    ctx.drawImage(iceImg, -size / 2, -size / 2, size, size);
    ctx.restore();
  });

  // 6. Real empty-glass optical edge sheen over active fill (gives crisp borosilicate rim & thickness during Beat 2!)
  if (f.milkLevel > 0.005 && f.marble < 0.98) {
    const sheenAlpha = (1 - ease(f.marble, 0.6, 0.98)) * 0.38;
    if (sheenAlpha > 0.01) {
      const emptyW = drawW * 1.065;
      ctx.save();
      ctx.globalAlpha = sheenAlpha;
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(emptyGlass, glassX - emptyW / 2, drawY, emptyW, drawH);
      ctx.restore();
    }
  }

  // 7. Official Karak Mqanes falcon crest printed cleanly on the PURE WHITE chilled milk band (y=0.635 -> zero ice behind!)
  const logoImg = imgs[6];
  const logoW = glassBotW * 0.72;
  const logoH = (logoW * 198) / 473;
  const logoCy = drawY + drawH * 0.642;
  ctx.save();
  ctx.globalAlpha = mix(0.62, 0.86, clamp(f.milkLevel * 1.5));
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(logoImg, 116, 105, 473, 198, glassX - logoW / 2, logoCy - logoH / 2, logoW, logoH);
  ctx.restore();

  // 8. BEAT 1: PORTAFILTER PULLING FRESH DOUBLE ESPRESSO INTO WAITING CARAFE
  if (f.portafilterIn > 0.01) {
    const pfImg = imgs[3];
    const carafeImg = imgs[4];
    const pfW = glassH * (f.phone ? 0.72 : 1.08);
    const pfH = (pfW * pfImg.height) / pfImg.width;
    const headOffsetX = -pfW * 0.332;
    const targetX = f.pullCarafeX;
    const pfRestY = f.pullCarafeY - glassH * (f.phone ? 0.38 : 0.44);
    const pfY = mix(-pfH, pfRestY, f.portafilterIn);
    const pfX = targetX - headOffsetX + (1 - f.portafilterIn) * w * 0.25;

    const cw = glassTopW * (f.phone ? 0.64 : 0.84);
    const ch = (cw * carafeImg.height) / carafeImg.width;
    ctx.save();
    ctx.globalAlpha = f.portafilterIn;
    ctx.drawImage(carafeImg, targetX - cw * 0.36, f.pullCarafeY - ch * 0.46, cw, ch);
    ctx.restore();

    if (f.pullStream > 0.01) {
      const spoutY = pfY + pfH * 0.435;
      const cupTopY = f.pullCarafeY - ch * 0.14;
      const endY = mix(spoutY, cupTopY, f.pullStream);
      drawStream(
        ctx,
        targetX - pfW * 0.084,
        spoutY,
        targetX - pfW * 0.042,
        endY,
        Math.max(2.5, pfW * 0.012),
        ["#2a1308", "#572911", "#8d4d20", "#d49b57"],
        t
      );
      drawStream(
        ctx,
        targetX + pfW * 0.084,
        spoutY,
        targetX + pfW * 0.042,
        endY,
        Math.max(2.5, pfW * 0.012),
        ["#2a1308", "#572911", "#8d4d20", "#d49b57"],
        t + 1.1
      );
    }

    ctx.save();
    ctx.globalAlpha = clamp(f.portafilterIn * 1.1);
    ctx.shadowColor = "rgba(42, 26, 14, 0.2)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(pfImg, pfX - pfW / 2, pfY - pfH / 2, pfW, pfH);
    ctx.restore();
  }

  // 9. BEAT 2: Real vessels glide cleanly in sequence — condensed-milk glass beaker (t<5.5) -> ceramic milk pitcher (t>=5.5)!
  if (f.milkPitcherIn > 0.01) {
    const useCondensed = f.t < 5.5;
    const swapOut = clamp((5.5 - f.t) / 0.22); // smooth 220ms handoff at exact step transition
    const swapIn = clamp((f.t - 5.38) / 0.22);

    if (useCondensed || f.t < 5.62) {
      const alpha = f.milkPitcherIn * swapOut;
      if (alpha > 0.01) {
        const bw = glassTopW * (f.phone ? 0.84 : 1.18);
        const bh = (bw * cmBeaker.height) / cmBeaker.width;
        const tilt = -(f.condensedStream * 0.64);
        const restX = glassX + glassTopW * (f.phone ? 0.58 : 0.88);
        const restY = glassBottomY - glassH * (f.phone ? 0.96 : 1.12);
        const bx = mix(w + bw * 0.6, restX, f.milkPitcherIn);
        const by = restY - f.condensedStream * glassH * 0.03;
        // Unclipped upper spout-to-rim bridge so pour stream never breaks at glass rim!
        if (f.condensedStream > 0.01) {
          const lx = -bw * 0.481, ly = -bh * 0.282;
          const spoutX = bx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
          const spoutY = by + lx * Math.sin(tilt) + ly * Math.cos(tilt);
          ctx.save();
          ctx.globalAlpha = alpha;
          drawStream(ctx, spoutX, spoutY, mix(spoutX, glassX, 0.35), drawY + drawH * 0.08, glassTopW * 0.072, ["#c9a66b", "#e9cd99", "#f6e3bc", "#fff8e7"], t);
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(bx, by);
        ctx.rotate(tilt);
        ctx.shadowColor = "rgba(42, 26, 14, 0.16)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(cmBeaker, -bw / 2, -bh / 2, bw, bh);
        ctx.restore();
      }
    }

    if (f.t >= 5.38) {
      const alpha = f.milkPitcherIn * swapIn;
      if (alpha > 0.01) {
        const pImg = imgs[5];
        const pw = glassTopW * (f.phone ? 0.84 : 1.24);
        const ph = (pw * pImg.height) / pImg.width;
        const tilt = -(f.milkStream * 0.68);
        const restX = glassX + glassTopW * (f.phone ? 0.58 : 0.92);
        const restY = glassBottomY - glassH * (f.phone ? 0.94 : 1.12);
        const px = mix(w + pw * 0.6, restX, f.milkPitcherIn);
        const py = restY - f.milkStream * glassH * 0.03;
        // Unclipped upper spout-to-rim bridge so cold milk stream connects seamlessly to spout lip!
        if (f.milkStream > 0.01) {
          const lx = -pw * 0.489, ly = -ph * 0.428;
          const spoutX = px + lx * Math.cos(tilt) - ly * Math.sin(tilt);
          const spoutY = py + lx * Math.sin(tilt) + ly * Math.cos(tilt);
          ctx.save();
          ctx.globalAlpha = alpha;
          drawStream(ctx, spoutX, spoutY, mix(spoutX, glassX, 0.35), drawY + drawH * 0.08, glassTopW * 0.058, ["#d9d2c6", "#f0ebe1", "#faf7f2", "#ffffff"], t * 1.2);
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(px, py);
        ctx.rotate(tilt);
        ctx.shadowColor = "rgba(42, 26, 14, 0.16)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(pImg, -pw / 2, -ph / 2, pw, ph);
        ctx.restore();
      }
    }
  }

  // 10. BEAT 3: Real borosilicate espresso carafe + UNCLIPPED continuous dark espresso pour stream over ice!
  if (f.espressoCarafeIn > 0.01) {
    const cImg = imgs[4];
    const cw = glassTopW * (f.phone ? 0.86 : 1.10);
    const ch = (cw * cImg.height) / cImg.width;
    const tilt = -(f.espressoStream * 0.72);
    const restX = glassX + glassTopW * (f.phone ? 0.66 : 0.94);
    const restY = glassBottomY - glassH * (f.phone ? 1.06 : 1.22);
    const cxP = mix(w + cw * 0.7, restX, f.espressoCarafeIn);
    const cyP = restY - f.espressoStream * glassH * 0.04;
    if (f.espressoStream > 0.01) {
      // Exact measured spout tip (-0.491, -0.403) on espresso-pitcher.webp
      const lx = -cw * 0.491, ly = -ch * 0.403;
      const spoutX = cxP + lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const spoutY = cyP + lx * Math.sin(tilt) + ly * Math.cos(tilt);
      const targetY = drawY + drawH * 0.16; // lands right atop the glistening crystal ice & crema crown!
      drawStream(
        ctx,
        spoutX,
        spoutY,
        glassX - glassTopW * 0.02,
        mix(spoutY, targetY, f.espressoStream),
        glassTopW * 0.052,
        ["#241106", "#582a10", "#8b4b1f", "#d6a060"],
        t * 1.4
      );
    }
    ctx.save();
    ctx.globalAlpha = clamp(f.espressoCarafeIn * 1.15);
    ctx.translate(cxP, cyP);
    ctx.rotate(tilt);
    ctx.shadowColor = "rgba(42, 26, 14, 0.18)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(cImg, -cw / 2, -ch / 2, cw, ch);
    ctx.restore();
  }
}

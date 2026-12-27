// Seconds on a single reversible timeline. Positions are in burger diameters
// above the contact point until the last projection into CSS pixels.
export const duration = 16;
export const stops = [0, 8.4, 12.92, duration];
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, s: number) => a + (b - a) * s;
export function ease(x: number, from: number, to: number) {
  const u = clamp((x - from) / (to - from));
  return u * u * (3 - 2 * u);
}

export const names = ["base", "beef", "tomato", "lettuce", "sauce", "bun"] as const;
export type Piece = (typeof names)[number];

// The six surfaces share a single texture, shot from the same camera.
const parts = {
  // source rectangle     resting y, floating y, width, height, drop start & impact
  base: [45, 1310, 934, 221, 0.094, 0.094, 0.938, 0.203, 0, 0],
  beef: [25, 1002, 974, 302, 0.253, 0.502, 1.03, 0.276, 0.64, 1.28],
  tomato: [36, 833, 950, 157, 0.381, 0.846, 0.951, 0.147, 1.02, 1.72],
  lettuce: [18, 588, 988, 235, 0.467, 1.16, 1.06, 0.222, 1.36, 2.1],
  sauce: [36, 384, 956, 201, 0.543, 1.47, 0.93, 0.172, 0, 0],
  bun: [46, 0, 932, 356, 0.726, 1.91, 0.965, 0.369, 1.74, 2.57],
};
export const textureRect = (id: Piece) => parts[id].slice(0, 4);

// Acceleration under gravity, followed by two small, damped rebounds.
// The closing pass uses the same trajectories but slightly less hang time.
function fall(t: number, from: number, hit: number) {
  if (t < hit) return 1 - clamp((t - from) / (hit - from)) ** 2;
  const dt = (t - hit) / (hit - from);
  return 0.071 * Math.abs(Math.sin(dt * 15)) * Math.exp(-9 * dt);
}

export function frameAt(t: number, w: number, h: number) {
  const phone = w / h < 1.08;
  const open = ease(t, 5.64, 7.32);
  // Keep the camera back until the top bun has started its descent.
  const close = ease(t, 10.26, 11.47);
  const labels = ease(t, 7.04, 7.82) * (1 - ease(t, 9.3, 9.81));
  const land = ease(t, 14.02, 15.58);
  const plateW = Math.min(w, h * 1.78);
  const plateH = (plateW * 941) / 1672;
  const plateY = (h - plateH) / 2 + (phone ? 0.028 : -0.015) * h;
  const compact = ease(t, 1.74, 3.15) * (1 - open) + close;
  const pour = ease(t, 4.25, 5.47);
  const lift = ease(t, 3.07, 3.87) * (1 - ease(t, 6.03, 7.37));
  const focus = ease(t, 3, 4.37) * (1 - open);
  const reveal = open * (1 - ease(t, 9.67, 11.14));
  const wide = Math.min(w * 0.37, h * 0.559);
  const portrait = Math.min(w * 0.824, h * 0.452);

  const exploded = phone ? Math.min(w * 0.49, h * 0.242) : Math.min(w * 0.29, h * 0.342);
  const initial = phone ? Math.min(w * 0.65, h * 0.276) : Math.min(w * 0.322, h * 0.383);
  let d = mix(mix(initial, exploded, open), phone ? portrait : wide, compact);
  d *= 1 + 0.048 * focus + 0.037 * ease(t, 11.15, 13.95);
  const x = mix(w * (phone ? 0.5 - 0.131 * reveal : 0.512), (w - plateW) / 2 + 0.428 * plateW, land);
  const y = mix(
    h * (phone ? 0.763 : 0.819) - Math.sin(land * Math.PI) * 0.06 * h,
    plateY + 0.838 * plateH,
    land,
  );
  d = mix(d, 0.178 * plateW, land);
  const layer = (id: Piece, i: number) => {
    const [, , , , resting, high, width, height, from, hit] = parts[id];
    const isBun = id === "bun";
    const isSauce = id === "sauce";
    const start = isBun ? 1.666 : high;
    const drop = hit ? fall(t, from, hit) : 0;
    const fallTime = 10.06 + (i - 1) * 0.194;
    const endDrop = fall(t, fallTime - 0.581, fallTime);
    const rising = ease(t, 5.57 + i * 0.087, 7.04 + i * 0.078);
    const float = drop + rising * endDrop;
    const pulse = Math.sin(t * 2.14 + i * 1.51);
    const air = (start - resting) * drop + (high - resting) * rising * endDrop;
    const up = isBun ? lift * ((h / d) * 0.78) : 0;
    const lean = i === 0 ? 0 : float * (0.032 * Math.cos(i * 4.6) + pulse * 0.018);
    const depth = float * 0.08 * Math.sin(i * 5 + t * 1.12);
    const compression = (at: number) =>
      ease(t, at - 0.025, at + 0.015) * Math.exp(-Math.max(0, t - at - 0.015) * 16);
    const impact = Math.max(hit ? compression(hit) : 0, i ? compression(fallTime) : 0);
    const size = d * (1 + 0.035 * depth);
    const sauceWidth = Math.pow(pour, 0.58);
    const px = x + size * (lean + (isBun ? -0.045 * lift : 0));
    const py =
      y -
      size *
        (resting +
          air +
          up +
          pulse * float * 0.019 -
          0.012 * impact -
          (isBun ? 0.044 * (1 - pour) : 0) -
          (isSauce ? 0.027 * (1 - pour) : 0));
    const wave = Math.sin(t * 0.87 + i * 0.45);
    return {
      id,
      x: px,
      y: py,
      w: size * width * (isSauce ? sauceWidth : 1),
      h: size * height * (1 - impact * 0.055) * (isSauce ? Math.sqrt(pour) : 1),
      roll: float * (0.058 * Math.sin(i * 4.8) + 0.03 * pulse) - (isBun ? lift * 0.198 : 0),
      pitch: float * 0.12 * wave + (isBun ? lift * 0.39 : 0),
      yaw: (0.081 * Math.sin(0.82 * t) + float * 0.13 * wave) * (1 - land),
      contact: 0,
    };
  };

  const pieces = names.map(layer);
  for (let i = 0; i < pieces.length - 1; i++) {
    const p = pieces[i];
    const above = pieces[i + (i === 3 && !pour ? 2 : 1)];
    const gap = p.y - p.h * 0.5 - above.y - above.h * 0.5;
    p.contact = (1 - ease(gap / d, -0.05, 0.125)) * (above.id === "sauce" ? pour : 1);
  }

  return { t, w, h, d, x, y, pieces, phone, labels, land, plateW, plateH, plateY };
}
export type Frame = ReturnType<typeof frameAt>;
export type Surface = Frame["pieces"][number];

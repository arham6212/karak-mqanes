// The food, box, shadows and labels are all sampled from this clock, in seconds.
export const duration = 16;
export const revealTime = 9.1;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, s: number) => a + (b - a) * s;
export function ease(x: number, from: number, to: number) {
  const u = clamp((x - from) / (to - from));
  return u * u * (3 - 2 * u);
}

export type Layer = {
  id: string;
  label: [en: string, ar: string];
  crop: [left: number, top: number, width: number, height: number];
  // Heights and sizes in burger widths, times in seconds.
  pose: [resting: number, floating: number, width: number, height: number, enter: number, land: number];
};

export type BurgerRecipe = {
  atlas: string;
  garnish: "onion-ring" | "pickle";
  sauceColors: [string, string, string, string];
  layers: Layer[]; // Bottom to top. The two bun halves share one label.
};

const beef: BurgerRecipe = {
  atlas: "/burger-story/ingredients.webp",
  garnish: "onion-ring",
  sauceColors: ["#a05834", "#d88e63", "#edaf87", "#f6cda8"],
  layers: [
    { id: "base", label: ["", ""], crop: [68, 1650, 890, 309], pose: [0.103, 0.103, 0.94, 0.22, 0, 0.53] },
    { id: "beef", label: ["Grilled beef", "لحم مشوي"], crop: [73, 1320, 875, 299], pose: [0.244, 0.438, 1.025, 0.225, 0.49, 1.24] },
    { id: "cheddar", label: ["Cheddar", "جبنة شيدر"], crop: [61, 1024, 894, 269], pose: [0.309, 0.739, 1.003, 0.181, 1.3, 2.04] },
    { id: "tomato", label: ["Tomato", "طماطم"], crop: [40, 850, 932, 155], pose: [0.369, 0.977, 0.949, 0.125, 2, 2.75] },
    { id: "lettuce", label: ["Crisp lettuce", "خس طازج"], crop: [32, 609, 964, 214], pose: [0.442, 1.212, 1.035, 0.187, 2.68, 3.48] },
    { id: "sauce", label: ["House sauce", "صلصة مقانيص"], crop: [34, 440, 945, 132], pose: [0.503, 1.45, 0.911, 0.113, 0, 0] },
    { id: "bun", label: ["Sesame bun", "خبز بالسمسم"], crop: [72, 8, 881, 400], pose: [0.693, 1.824, 0.98, 0.376, 5.94, 6.74] },
  ],
};

const magnum: BurgerRecipe = {
  atlas: "/burger-story/magnum-chicken.webp",
  garnish: "pickle",
  sauceColors: ["#a33c09", "#d9610e", "#ef871e", "#ffcb7a"],
  layers: [
    { id: "base", label: ["", ""], crop: [52, 1720, 912, 268], pose: [0.111, 0.111, 0.96, 0.234, 0, 0.53] },
    { id: "mayo", label: ["Mayo", "مايونيز"], crop: [41, 1517, 934, 116], pose: [0.181, 0.375, 0.951, 0.091, 0.49, 1.24] },
    { id: "slaw", label: ["Slaw", "سلطة الملفوف"], crop: [20, 1252, 986, 182], pose: [0.235, 0.615, 1.083, 0.174, 1.3, 2.04] },
    { id: "pickles", label: ["Pickles", "مخلّل"], crop: [58, 1031, 908, 156], pose: [0.303, 0.886, 0.91, 0.124, 2, 2.75] },
    { id: "chicken", label: ["Fried chicken", "دجاج مقلي"], crop: [17, 670, 984, 290], pose: [0.444, 1.197, 1.058, 0.304, 2.68, 3.48] },
    { id: "sauce", label: ["Magnum sauce", "صلصة ماغنوم"], crop: [34, 468, 950, 142], pose: [0.55, 1.516, 0.927, 0.118, 0, 0] },
    { id: "bun", label: ["Brioche bun", "خبز بريوش"], crop: [68, 59, 878, 330], pose: [0.713, 1.834, 0.987, 0.356, 5.94, 6.74] },
  ],
};

export const burgerRecipes = new Map([
  ["beef-burger", beef],
  ["magnum-chicken-burger", magnum],
]);

function fall(t: number, from: number, hit: number) {
  if (t < hit) return 1 - clamp((t - from) / (hit - from)) ** 2;
  const dt = (t - hit) / (hit - from);
  return 0.042 * Math.abs(Math.sin(dt * 16)) * Math.exp(-10 * dt);
}

export function frameAt(t: number, w: number, h: number, sheetHeight = 0, sheetProgress = 0, recipe = beef) {
  const phone = w / h <= 1.08 || w <= 555;
  // Reframe the same scene in the space above the opening order panel.
  const stageH = Math.max(1, h - sheetHeight * sheetProgress);
  const open = ease(t, 6.91, 8.46);
  const close = ease(t, 10.72, 11.94);
  const labels = ease(t, 8.04, 8.81) * (1 - ease(t, 9.95, 10.36));
  const reveal = open * (1 - ease(t, 10.24, 11.6));
  const pour = ease(t, 4.25, 5.47);
  const floor = stageH * mix(phone ? 0.715 : 0.782, 0.835, sheetProgress);
  const wide = phone ? Math.min(w * 0.81, stageH * 0.535) : Math.min(w * 0.49, stageH * 0.618);
  const exploded = phone ? Math.min(w * 0.497, stageH * 0.273) : Math.min(w * 0.305, stageH * 0.33);
  const scale = 0.936 + 0.064 * ease(t, 0.5, 4.8) + 0.035 * ease(t, 10, 12);
  const stack = mix(wide * scale, exploded, open - close);

  // The tray slides under the airborne burger. The front wall sits on a
  // separate plane, so the base passes behind it as it sinks into the tray.
  const lift = ease(t, 12, 13.16);
  const settle = ease(t, 13.22, 14.28);
  const slide = ease(t, 12.43, 13.56);
  const lid = ease(t, 14.29, 15.55);
  const focalX = w * (phone ? 0.5 : mix(0.627, 0.5, sheetProgress));
  const boxW = Math.min(w * (phone ? 0.814 : 0.555), stageH * 0.73) * (1 + 0.028 * ease(t, 14, 16));
  const boxX = mix(w + 0.53 * boxW, focalX, slide);
  const boxY = floor + 0.006 * boxW * ease(t, 15.46, 15.55) * (1 - ease(t, 15.55, 15.74));
  const lidY =
    mix(-0.12 * boxW, boxY - 0.165 * boxW, lid) -
    0.008 * boxW * ease(t, 15.55, 15.63) * (1 - ease(t, 15.63, 15.78));
  const d = mix(stack, boxW * 0.61, lift);
  const x =
    mix(focalX, w * (phone ? 0.362 : 0.537), reveal) - d * 0.105 * Math.sin(Math.PI * ease(t, 12, 14.28));
  const y = floor - boxW * (0.38 * lift - 0.238 * settle);
  const layer = ({ id, crop, pose }: Layer, i: number) => {
    const [resting, high, width, height, from, hit] = pose;
    const drop = hit ? fall(t, from, hit) : 0;
    const fallTime = 10.4 + (i - 1) * 0.206;
    const above = recipe.layers.length - 1 - i;
    const rising = i ? ease(t, 6.97 + above * 0.074, 8.31 + above * 0.067) : 0;
    const floating = rising * fall(t, fallTime - 0.59, fallTime);
    const pulse = Math.sin(t * 2.14 + i * 1.51);
    const air = floating * (high - resting + 0.018 * pulse);
    // Each piece starts entirely above the crop. Only the roll base is in
    // view on the first beat, with the sauce growing from the first drop.
    const distance = i ? y + d * (height * 0.84 - 0.94 * resting) : Math.min(stageH * 0.27, d * 0.64);
    const travel = drop * distance;
    const compression = (at: number) =>
      ease(t, at - 0.02, at + 0.02) * Math.exp(-Math.max(0, t - at - 0.02) * 19);
    const impact = Math.max(hit ? compression(hit) : 0, i ? compression(fallTime) : 0);
    const wave = Math.sin(t * 0.87 + i * 0.45);
    const moving = drop + floating;
    const size = d * (1 - 0.06 * drop);
    return {
      id,
      crop,
      x: x + size * moving * (0.027 * Math.cos(i * 4.6) + pulse * 0.019),
      y: y - travel - size * (resting + air - 0.009 * impact),
      w: size * width * (id === "sauce" ? Math.pow(pour, 0.58) : 1),
      h: size * height * (1 - impact * 0.055) * (id === "sauce" ? Math.sqrt(pour) : 1),
      roll: moving * (0.109 * Math.sin(i * 4.8) + 0.047 * pulse) + 0.035 * Math.sin(Math.PI * lift),
      pitch: moving * 0.15 * wave,
      yaw: (0.068 * Math.sin(0.82 * t) + moving * 0.13 * wave) * (1 - lift),
      drape:
        id === "cheddar"
          ? ease(t, hit - 0.05, hit + 0.24) * (1 - rising + ease(t, fallTime - 0.04, fallTime + 0.16))
          : 0,
      contact: 0,
    };
  };
  const pieces = recipe.layers.map(layer);
  for (let i = 0; i < pieces.length - 1; i++) {
    const p = pieces[i],
      above = pieces[i + 1];
    const gap = p.y - p.h * 0.5 - above.y - above.h * 0.5;
    p.contact = (1 - ease(gap / d, -0.05, 0.125)) * (above.id === "sauce" ? pour : 1);
  }
  return {
    t,
    w,
    h,
    d,
    x,
    y,
    pieces,
    sauceColors: recipe.sauceColors,
    phone,
    labels,
    stageH,
    focalX,
    floor,
    lift,
    settle,
    slide,
    lid,
    boxW,
    boxX,
    boxY,
    lidY,
  };
}
export type Frame = ReturnType<typeof frameAt>;
export type Surface = Frame["pieces"][number];

// Single deterministic clock (0 -> 16s) driving every vessel, fluid layer,
// ice cube, marbled swirl, label, and Beat 4 format card in strict barista order.
export const LATTE_DURATION = 16;
export const LATTE_LAYERS_TIME = 11.4; // Crisp 3-layer marbled hold with 4 callouts
export const LATTE_SERVE_TIME = 15.6;

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const mix = (a: number, b: number, s: number) => a + (b - a) * s;
export function ease(x: number, from: number, to: number) {
  const u = clamp((x - from) / (to - from));
  return u * u * (3 - 2 * u);
}
export function easeOutCubic(x: number, from: number, to: number) {
  const u = clamp((x - from) / (to - from));
  return 1 - (1 - u) ** 3;
}
export function easeInOutCubic(x: number, from: number, to: number) {
  const u = clamp((x - from) / (to - from));
  return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
}

export interface LatteIngredientNote {
  id: string;
  en: string;
  ar: string;
  detailEn: string;
  detailAr: string;
  // Fraction of liquid height inside the glass (0 = bottom, 1 = top)
  heightFrac: number;
}

// Exact measured layer coordinates inside the 620x1020 latte-hero-glass.webp canvas (heightFrac: 0 = heel top 0.895, 1 = rim 0.095)
export const LATTE_NOTES: LatteIngredientNote[] = [
  {
    id: "espresso",
    en: "Double espresso",
    ar: "إسبريسو مزدوج",
    detailEn: "60 ml · floated slow",
    detailAr: "٦٠ مل · صب هادئ",
    heightFrac: 0.78, // rich dark espresso crown & caramel marbling
  },
  {
    id: "ice",
    en: "Crystal ice",
    ar: "ثلج نقي",
    detailEn: "Full glass · chilled",
    detailAr: "مملوء · تبريد سريع",
    heightFrac: 0.56, // glistening ice suspended in marbling transition
  },
  {
    id: "milk",
    en: "Cold whole milk",
    ar: "حليب بارد",
    detailEn: "165 ml · silky body",
    detailAr: "١٦٥ مل · قوام مخملي",
    heightFrac: 0.34, // pure white chilled milk body
  },
  {
    id: "condensed",
    en: "Condensed milk",
    ar: "حليب مكثّف",
    detailEn: "30 ml · sweet base",
    detailAr: "٣٠ مل · قاعدة حلوة",
    heightFrac: 0.10, // dense golden-ivory sweetened base
  },
];

// Four real Karak Mqanes Spanish Latte formats matching the 2x2 sheet crops
export interface LatteFormatCard {
  sizeLabel: string; // matches home-data.json sizes[].label exactly!
  kickerEn: string;
  kickerAr: string;
  titleEn: string;
  titleAr: string;
  subEn: string;
  subAr: string;
  cropPos: string; // CSS background-position for 2x2 sheet
  slot: "outer-left" | "inner-left" | "inner-right" | "outer-right";
}

export const LATTE_FORMATS: LatteFormatCard[] = [
  {
    sizeLabel: "Cold",
    kickerEn: "ICED",
    kickerAr: "مثلّج",
    titleEn: "Spanish Latte",
    titleAr: "سبانش لاتيه بارد",
    subEn: "Double shot · over ice",
    subAr: "دبل شوت · مع ثلج",
    cropPos: "0% 0%",
    slot: "outer-left",
  },
  {
    sizeLabel: "Hot",
    kickerEn: "HOT",
    kickerAr: "ساخن",
    titleEn: "Velvet Hot",
    titleAr: "سبانش لاتيه ساخن",
    subEn: "Steamed · velvety",
    subAr: "حليب مبخّر · ناعم",
    cropPos: "100% 0%",
    slot: "inner-left",
  },
  {
    sizeLabel: "Spanish Bottle",
    kickerEn: "BOTTLE",
    kickerAr: "زجاجة",
    titleEn: "Grab & Go",
    titleAr: "زجاجة فردية",
    subEn: "Chilled · 250 ml",
    subAr: "مبرّدة · جاهزة",
    cropPos: "0% 100%",
    slot: "inner-right",
  },
  {
    sizeLabel: "Spanish Latte 1L Bottle",
    kickerEn: "SHARING",
    kickerAr: "للجمعات",
    titleEn: "1 Litre Bottle",
    titleAr: "زجاجة ١ لتر",
    subEn: "Made for the majlis",
    subAr: "مثالية للمجلس",
    cropPos: "100% 100%",
    slot: "outer-right",
  },
];

// Deterministic ice cubes (normalized within glass width/height!)
export const ICE_CUBES = [
  { x: -0.22, targetY: 0.78, scale: 0.42, baseRot: -0.24, dropAt: 7.05, bobPhase: 0.4 },
  { x: 0.21, targetY: 0.72, scale: 0.40, baseRot: 0.28, dropAt: 7.22, bobPhase: 1.5 },
  { x: -0.02, targetY: 0.56, scale: 0.39, baseRot: 0.10, dropAt: 7.38, bobPhase: 2.3 },
  { x: -0.24, targetY: 0.44, scale: 0.37, baseRot: 0.32, dropAt: 7.56, bobPhase: 3.1 },
  { x: 0.23, targetY: 0.36, scale: 0.38, baseRot: -0.18, dropAt: 7.72, bobPhase: 4.0 },
  { x: -0.14, targetY: 0.20, scale: 0.43, baseRot: -0.12, dropAt: 7.90, bobPhase: 5.0 },
  { x: 0.16, targetY: 0.17, scale: 0.41, baseRot: 0.20, dropAt: 8.06, bobPhase: 5.8 },
];

// Ambient roasted coffee beans orbiting around Beat 1 portafilter pull
export const COFFEE_BEANS = [
  // Ambient roasted coffee beans orbiting cleanly around Beat 1 (kept clear of portafilter & carafe!)
  { x: -0.95, y: -0.22, scale: 0.13, rot: 0.5, phase: 0.1 },
  { x: 0.92, y: -0.58, scale: 0.11, rot: -0.8, phase: 1.4 },
  { x: -0.78, y: 0.35, scale: 0.095, rot: 1.2, phase: 2.7 },
  { x: 1.08, y: 0.28, scale: 0.12, rot: -0.3, phase: 3.9 },
  { x: -0.88, y: -0.62, scale: 0.085, rot: 0.9, phase: 4.8 },
  { x: 0.62, y: 0.56, scale: 0.09, rot: -1.1, phase: 5.5 },
];

export interface LatteFrame {
  t: number;
  w: number;
  h: number;
  phone: boolean;
  // Center crystal glass dimensions & position
  glassX: number;
  glassBottomY: number;
  glassTopW: number;
  glassBotW: number;
  glassH: number;
  // Phase weights (all 0..1, 100% continuous!)
  portafilterIn: number;      // Beat 1 brushed steel portafilter glides in & pulls espresso
  pullStream: number;         // Twin dark espresso streams pulling into carafe (0.7 -> 2.7s)
  beansVis: number;           // Orbiting arabica beans around Beat 1
  wordProgress: number;       // Rising masked "Double / espresso" behind vessel
  milkPitcherIn: number;      // Beat 2 matte ceramic pitcher pours condensed milk & cold milk
  condensedStream: number;    // Thick ivory-golden condensed milk pour (4.2 -> 5.4s)
  milkStream: number;         // Silky cold whole milk pour (5.5 -> 6.9s)
  condensedLevel: number;     // 0 -> 1 bottom sweetened cushion inside glass
  milkLevel: number;          // 0 -> 1 cold whole milk body inside glass
  iceDropCount: number[];     // 0..1 individual drop progress per cube (7.05 -> 8.6s)
  condensation: number;       // Cool water beads on outer glass after ice lands
  espressoCarafeIn: number;   // Beat 3 borosilicate carafe glides up & pours espresso over ice
  espressoStream: number;     // Silky dark amber espresso pour stream (9.2 -> 11.2s)
  marble: number;             // 0 -> 1 volumetric espresso cascade tendrils around ice
  labels: number;             // 0 -> 1 discrete leader-line callouts (10.5 -> 12.6s)
  sipHeadline: number;        // 0 -> 1 Matcha-style double SIP / SIP
  beat1Copy: number;          // 0 -> 1 Beat 1 copy (0 -> 3.6s)
  beat2Copy: number;          // 0 -> 1 Beat 2 copy (4.0 -> 8.5s)
  shopDissolve: number;       // 0 -> 1 Beat 4 "CHOOSE YOUR POUR" showcase (12.8 -> 14.5s)
  floorY: number;
  // Carafe pull target in Beat 1 (sits to right/below portafilter while brewing!)
  pullCarafeX: number;
  pullCarafeY: number;
  pullFill: number;
}

export function sampleLatteFrame(t: number, w: number, h: number): LatteFrame {
  const phone = w / h <= 1.05 || w <= 720;
  const floorY = h * (phone ? 0.81 : 0.80);

  // Beat transitions (glass smoothly scales from hero -> inspect -> Beat 4 centerpiece!)
  const serve = easeInOutCubic(t, 12.7, 14.2);
  const inspectShift = easeInOutCubic(t, 10.2, 10.9) * (1 - easeInOutCubic(t, 12.3, 13.0));
  const beat1Shift = (1 - easeInOutCubic(t, 3.0, 3.9));

  // Glass height uses the EXACT 620:1020 canvas proportion (actual glass body fills ~95% of height, ~0.53 top width!)
  const glassHBase = phone ? Math.min(h * 0.42, w * 0.86) : Math.min(h * 0.58, w * 0.31);
  const glassH = mix(glassHBase, glassHBase * (phone ? 0.63 : 0.85), serve);
  const glassTopW = glassH * 0.525;
  const glassBotW = glassH * 0.355;

  // On mobile Beat 1, shift glass slightly left so portafilter & carafe sit balanced inside the 390px viewport!
  const glassX = phone
    ? mix(mix(w * 0.5, w * 0.37, beat1Shift), w * 0.31, inspectShift)
    : mix(w * 0.5, w * 0.445, inspectShift);
  const glassBottomY = phone
    ? mix(floorY, h * 0.555, serve)
    : floorY + serve * (-h * 0.015);

  // Beat 1: portafilter pulls fresh double espresso straight into the glass carafe before lifting away
  const portafilterIn = easeOutCubic(t, 0.0, 0.8) * (1 - easeInOutCubic(t, 3.0, 3.9));
  const pullStream = ease(t, 0.65, 0.95) * (1 - ease(t, 2.55, 2.9));
  const pullFill = ease(t, 0.7, 2.7);
  const beansVis = (1 - ease(t, 3.1, 4.1)) * (0.85 + 0.15 * ease(t, 0, 0.8));
  const wordProgress = easeOutCubic(t, 1.35, 3.25) * (1 - easeInOutCubic(t, 3.55, 4.35));

  // Beat 2: authentic Spanish Latte order — Condensed milk -> Cold milk -> Crystal ice!
  const milkPitcherIn =
    easeOutCubic(t, 3.85, 4.6) * (1 - easeInOutCubic(t, 6.75, 7.45));
  const condensedStream = ease(t, 4.25, 4.48) * (1 - ease(t, 5.25, 5.5));
  const milkStream = ease(t, 5.55, 5.75) * (1 - ease(t, 6.7, 6.95));
  const condensedLevel = easeOutCubic(t, 4.3, 5.45);
  const milkLevel = easeOutCubic(t, 5.6, 6.95);

  const iceDropCount = ICE_CUBES.map((cube) => clamp((t - cube.dropAt) / 0.58));
  const condensation = ease(t, 7.7, 9.6);

  // Beat 3: Espresso carafe glides in, pours slowly over ice -> exits cleanly before t=11.4 Layers hold!
  const espressoCarafeIn =
    easeOutCubic(t, 8.55, 9.20) * (1 - easeInOutCubic(t, 10.85, 11.35));
  const espressoStream = ease(t, 9.10, 9.38) * (1 - ease(t, 10.65, 10.92));
  const marble = easeOutCubic(t, 9.25, 11.75);

  // Labels & typography (cleanly separated windows — zero colliding text!)
  const beat1Copy = (1 - ease(t, 3.2, 3.9));
  const beat2Copy = ease(t, 3.9, 4.55) * (1 - ease(t, 8.15, 8.75));
  const sipHeadline = ease(t, 8.8, 9.45) * (1 - ease(t, 12.4, 13.0));
  const labels = ease(t, 10.35, 11.0) * (1 - ease(t, 12.35, 12.8));
  const shopDissolve = serve;

  // Carafe pull position during Beat 1 (right side of glass, hovering beneath twin portafilter spouts)
  const pullCarafeX = phone ? glassX + glassTopW * 0.82 : glassX + glassTopW * 1.18;
  const pullCarafeY = phone ? glassBottomY - glassH * 0.48 : glassBottomY - glassH * 0.56;

  return {
    t,
    w,
    h,
    phone,
    glassX,
    glassBottomY,
    glassTopW,
    glassBotW,
    glassH,
    portafilterIn,
    pullStream,
    beansVis,
    wordProgress,
    milkPitcherIn,
    condensedStream,
    milkStream,
    condensedLevel,
    milkLevel,
    iceDropCount,
    condensation,
    espressoCarafeIn,
    espressoStream,
    marble,
    labels,
    sipHeadline,
    beat1Copy,
    beat2Copy,
    shopDissolve,
    floorY,
    pullCarafeX,
    pullCarafeY,
    pullFill,
  };
}

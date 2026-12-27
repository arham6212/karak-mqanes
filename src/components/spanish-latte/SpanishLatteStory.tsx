"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  Check,
  ChevronDown,
  Clock,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  X,
} from "lucide-react";
import { Price, useArabic } from "../Language";
import type { HomeMenuItem, PriceTier } from "@/lib/types";
import { Quantity, getSizePrice, total, type Basket } from "../burger/Basket";
import {
  LATTE_DURATION,
  LATTE_FORMATS,
  LATTE_LAYERS_TIME,
  LATTE_NOTES,
  clamp,
  ease,
  mix,
  sampleLatteFrame,
} from "./motion";
import { drawLatteScene, prepareLatte } from "./draw";
import "./latte.css";

interface SpanishLatteStoryProps {
  item: HomeMenuItem;
  priceTier: PriceTier;
  basket: Basket;
  onClose: () => void;
  onViewBasket: () => void;
  onUnavailable: () => void;
}

const RECIPE_THUMBS = [
  { id: "espresso", src: "/spanish-latte/espresso-pitcher.webp", en: "Double espresso", ar: "إسبريسو مزدوج", qtyEn: "60 ml", qtyAr: "٦٠ مل" },
  { id: "ice", src: "/spanish-latte/ice-cube.webp", en: "Crystal ice", ar: "ثلج نقي", qtyEn: "Full cup", qtyAr: "كوب مملوء" },
  { id: "milk", src: "/spanish-latte/milk-pitcher.webp", en: "Cold milk", ar: "حليب بارد", qtyEn: "165 ml", qtyAr: "١٦٥ مل" },
  { id: "condensed", src: "/spanish-latte/condensed-milk.webp", en: "Condensed base", ar: "حليب مكثّف", qtyEn: "30 ml", qtyAr: "٣٠ مل" },
];

export default function SpanishLatteStory({
  item,
  priceTier,
  basket,
  onClose,
  onViewBasket,
  onUnavailable,
}: SpanishLatteStoryProps) {
  const ar = useArabic();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const railRef = useRef<HTMLInputElement>(null);
  const clockRef = useRef<HTMLTimeElement>(null);
  const maskWordRef = useRef<HTMLDivElement>(null);
  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sipRef = useRef<HTMLDivElement>(null);
  const shopRef = useRef<HTMLDivElement>(null);
  const noteRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bagRef = useRef<HTMLButtonElement>(null);
  const flightRef = useRef<HTMLSpanElement>(null);
  const detailsBtnRef = useRef<HTMLButtonElement>(null);
  const backBtnRef = useRef<HTMLButtonElement>(null);

  const ctrlRef = useRef<{
    toggle: () => void;
    inspectLayers: () => void;
    seek: (time: number, direct?: boolean) => void;
    setDetails: (open: boolean) => void;
    pause: () => void;
  } | null>(null);

  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"loading" | "playing" | "paused" | "layers" | "finished">("loading");
  const [details, showDetails] = useState(false);
  const [selectedSize, setSelectedSize] = useState(item.sizes[1]?.label ?? item.sizes[0]?.label ?? "Cold");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Only Takeaway Hot/Cold are covered by signaturePrice (QAR 20); bottles keep their real listed price (e.g. 1L = QAR 55).
  const formatPriceForSize = (size: (typeof item.sizes)[number] | undefined) => {
    if (!size) return getSizePrice(item, size, priceTier);
    if (priceTier === "signature" && item.signaturePrice && size.label !== "Hot" && size.label !== "Cold") {
      return size.price;
    }
    return getSizePrice(item, size, priceTier);
  };
  const activeSizeObj = item.sizes.find((s) => s.label === selectedSize) ?? item.sizes[0];
  const activeUnitPrice = formatPriceForSize(activeSizeObj);
  const finished = mode === "finished";
  const inspecting = mode === "layers";
  const prepTime = ar ? item.time.replace(/mins?/, "دقيقة") : item.time;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let raf = 0;
    let imgs: HTMLImageElement[] | null = null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let current = reduced ? LATTE_LAYERS_TIME : 0;
    let target = current;
    let playing = !reduced;
    let detailsOpen = false;
    let transition: { from: number; len: number; age: number } | undefined;
    let w = 0, h = 0, prevNow = 0;

    function request() {
      if (!raf && !disposed) raf = requestAnimationFrame(render);
    }

    function applyDOM(f: ReturnType<typeof sampleLatteFrame>) {
      if (railRef.current) {
        railRef.current.value = String(f.t);
        railRef.current.style.setProperty("--progress", `${(f.t / LATTE_DURATION) * 100}%`);
      }
      if (clockRef.current) {
        const text = `0:${String(Math.floor(f.t)).padStart(2, "0")}`;
        if (clockRef.current.textContent !== text) clockRef.current.textContent = text;
      }

      // Masked rising word behind glass in Beat 1 ("Double / espresso")
      if (maskWordRef.current) {
        const o = f.wordProgress;
        maskWordRef.current.style.opacity = o.toFixed(3);
        maskWordRef.current.style.visibility = o <= 0.005 ? "hidden" : "visible";
        maskWordRef.current.style.transform = `translate3d(0, ${((1 - o) * 60).toFixed(1)}px, 0)`;
      }

      // Beat 1 editorial block
      if (beat1Ref.current) {
        beat1Ref.current.style.opacity = f.beat1Copy.toFixed(3);
        beat1Ref.current.style.visibility = f.beat1Copy <= 0.005 ? "hidden" : "visible";
        beat1Ref.current.style.transform = `translate3d(0, ${(-(1 - f.beat1Copy) * 28).toFixed(1)}px, 0)`;
      }

      // Beat 2 editorial block + active barista step pill
      if (beat2Ref.current) {
        beat2Ref.current.style.opacity = f.beat2Copy.toFixed(3);
        beat2Ref.current.style.visibility = f.beat2Copy <= 0.005 ? "hidden" : "visible";
        beat2Ref.current.style.transform = `translate3d(0, ${((1 - f.beat2Copy) * 20).toFixed(1)}px, 0)`;
      }
      const stepIdx = f.t < 5.5 ? 0 : f.t < 7.0 ? 1 : 2;
      stepRefs.current.forEach((el, i) => {
        if (el) el.dataset.active = String(i === stepIdx);
      });

      // Beat 3 double SIP / SIP
      if (sipRef.current) {
        sipRef.current.style.opacity = f.sipHeadline.toFixed(3);
        sipRef.current.style.visibility = f.sipHeadline <= 0.005 ? "hidden" : "visible";
        sipRef.current.style.transform = `translate3d(0, ${((1 - f.sipHeadline) * 18).toFixed(1)}px, 0)`;
      }

      // 4 discrete leader lines anchored right to each REAL photographed layer inside the glass!
      const drawH = f.glassH / 0.96;
      const drawY = f.glassBottomY - drawH * 0.98;
      const yHeelTop = drawY + drawH * 0.892;
      const yRimTop = drawY + drawH * 0.125;
      const maxLiqH = yHeelTop - yRimTop;
      LATTE_NOTES.forEach((note, i) => {
        const el = noteRefs.current[i];
        if (!el) return;
        const p = ease(f.labels, 0.08 * i, 0.58 + 0.08 * i);
        const ny = yHeelTop - maxLiqH * note.heightFrac;
        const localW = mix(f.glassBotW, f.glassTopW, note.heightFrac) * 0.92;
        const startX = f.glassX + localW * 0.5 + (f.phone ? 6 : 14);
        const endX = f.phone ? Math.min(f.w - 118, f.w * 0.61) : Math.min(f.w - 230, f.w * 0.68);
        const stemW = Math.max(f.phone ? 18 : 42, endX - startX) * p;
        el.style.transform = `translate3d(${startX.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
        el.style.setProperty("--stem", `${stemW.toFixed(1)}px`);
        el.style.opacity = p.toFixed(3);
        el.style.visibility = p <= 0.005 ? "hidden" : "visible";
      });

      // Beat 4 Matcha showcase state (with hysteresis)
      if (shopRef.current) {
        const isIn = f.shopDissolve > 0.35;
        shopRef.current.dataset.in = String(isIn);
        shopRef.current.dataset.live = String(f.shopDissolve > 0.55);
      }
    }

    function render(now: number) {
      raf = 0;
      if (disposed || !imgs || !w || !h) return;
      const dt = prevNow ? Math.min(0.05, (now - prevNow) / 1000) : 0;
      prevNow = now;
      const wasFinished = current === LATTE_DURATION;

      if (transition) {
        transition.age += dt;
        current = mix(transition.from, target, ease(transition.age, 0, transition.len));
        if (transition.age >= transition.len) {
          transition = undefined;
          current = target;
        }
      } else if (playing) {
        current = target = Math.min(current + dt, LATTE_DURATION);
      } else {
        current += (target - current) * (1 - Math.exp(-dt * 18));
        if (Math.abs(current - target) < 0.002) current = target;
      }

      if (!wasFinished && current === LATTE_DURATION && target === LATTE_DURATION) {
        playing = false;
        setMode("finished");
      }

      const frame = sampleLatteFrame(current, w, h);
      drawLatteScene(ctx!, imgs, frame);
      applyDOM(frame);

      if (playing || target !== current || Boolean(transition)) request();
      else prevNow = 0;
    }

    function resize() {
      const rw = root!.clientWidth;
      const rh = root!.clientHeight;
      if (!rw || !rh) return;
      if (rw === w && rh === h) return;
      w = rw;
      h = rh;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      request();
    }

    function seek(time: number, direct = false) {
      transition = undefined;
      target = clamp(time, 0, LATTE_DURATION);
      if (direct || reduced) current = target;
      playing = false;
      setMode(
        current === LATTE_DURATION && target === LATTE_DURATION
          ? "finished"
          : target === LATTE_LAYERS_TIME
            ? "layers"
            : "paused"
      );
      request();
    }

    function toggle() {
      transition = undefined;
      if (!playing && current === LATTE_DURATION) current = target = 0;
      playing = !playing;
      target = current;
      setMode(playing ? "playing" : "paused");
      request();
    }

    function inspectLayers() {
      if (!playing && target === LATTE_LAYERS_TIME) {
        toggle();
        return;
      }
      const from = current;
      seek(LATTE_LAYERS_TIME);
      if (!reduced) {
        transition = { from, age: 0, len: Math.min(1.4, 0.35 + Math.abs(from - LATTE_LAYERS_TIME) * 0.14) };
      }
    }

    function setDetailsState(shown: boolean) {
      if (detailsOpen === shown) return;
      detailsOpen = shown;
      if (shown) seek(current, true);
      showDetails(shown);
    }

    ctrlRef.current = {
      toggle,
      inspectLayers,
      seek,
      setDetails: setDetailsState,
      pause: () => seek(current, true),
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !e.deltaY) return;
      if (detailsOpen) {
        const sheet = root.querySelector<HTMLElement>(".latte-sheet");
        if (e.deltaY < -5 && sheet && sheet.scrollTop <= 0) setDetailsState(false);
        return;
      }
      e.preventDefault();
      if (current === LATTE_DURATION && e.deltaY > 0) {
        setDetailsState(true);
        return;
      }
      const dist = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? h : 1);
      seek(target + (dist * LATTE_DURATION) / (h * 4));
    };

    let dragStart: { y: number; time: number } | undefined;
    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || (e.target as HTMLElement).closest("button,input")) return;
      if (detailsOpen) return;
      root.setPointerCapture(e.pointerId);
      dragStart = { y: e.clientY, time: current };
    };
    const onMove = (e: PointerEvent) => {
      if (!dragStart || !e.isPrimary) return;
      const dy = dragStart.y - e.clientY;
      if (dy > 28 && dragStart.time === LATTE_DURATION) {
        setDetailsState(true);
        dragStart = undefined;
      } else if (Math.abs(dy) > 4) {
        seek(dragStart.time + (dy * LATTE_DURATION) / (h * 1.4));
      }
    };
    const onUp = () => { dragStart = undefined; };

    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (detailsOpen) {
        if (e.key === "PageUp" || e.key === "ArrowUp") { e.preventDefault(); setDetailsState(false); }
        return;
      }
      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
          if (current === LATTE_DURATION) setDetailsState(true);
          else seek(target + (e.key === "PageDown" ? 3 : 0.6));
          break;
        case "ArrowRight": seek(target + 0.6); break;
        case "ArrowLeft":
        case "ArrowUp": seek(target - 0.6); break;
        case "Home": seek(0, true); break;
        case "End": seek(LATTE_DURATION, true); break;
        case " ":
          if (e.target instanceof HTMLButtonElement) return;
          toggle();
          break;
        case "k": toggle(); break;
        default: return;
      }
      e.preventDefault();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(root);
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("lostpointercapture", onUp);
    root.addEventListener("keydown", onKey);

    prepareLatte()
      .then((loadedImgs) => {
        if (disposed) return;
        imgs = loadedImgs;
        setReady(true);
        setMode(reduced ? "layers" : "playing");
        resize();
        request();
      })
      .catch(() => {
        if (!disposed) onUnavailable();
      });

    return () => {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(raf);
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("lostpointercapture", onUp);
      root.removeEventListener("keydown", onKey);
    };
  }, [onUnavailable]);

  useEffect(() => {
    if (!ctrlRef.current) return;
    (details ? backBtnRef : detailsBtnRef).current?.focus({ preventScroll: true });
  }, [details]);

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1300);
    return () => clearTimeout(t);
  }, [added]);

  function handleAdd(e: React.MouseEvent<HTMLButtonElement>) {
    basket.add(item.id, quantity, activeSizeObj?.label);
    setAdded(true);
    setQuantity(1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const token = flightRef.current, bag = bagRef.current;
    if (!token || !bag) return;
    const s = e.currentTarget.getBoundingClientRect(), d = bag.getBoundingClientRect();
    const x = s.left + s.width / 2, y = s.top + s.height / 2;
    token.style.left = `${x}px`;
    token.style.top = `${y}px`;
    token.animate(
      [
        { transform: "scale(.6)", opacity: 0 },
        { transform: "translateY(-36px) scale(1.06)", opacity: 1, offset: 0.2 },
        { transform: `translate(${(d.left + d.width / 2 - x) * 0.4}px,${(d.top + d.height / 2 - y) * 0.72}px) scale(.86)`, opacity: 1, offset: 0.58 },
        { transform: `translate(${d.left + d.width / 2 - x}px,${d.top + d.height / 2 - y}px) scale(.38)`, opacity: 0 },
      ],
      { duration: 640, easing: "cubic-bezier(.4,0,.25,1)" }
    );
  }

  return (
    <div ref={rootRef} className="latte-story" data-details={details} data-finished={finished}>
      <canvas ref={canvasRef} className="latte-canvas" aria-hidden="true" />

      {/* Beat 1 masked rising typography (Matcha "Stone / ground") */}
      <div ref={maskWordRef} className="latte-mask-word" aria-hidden="true" style={{ opacity: 0, visibility: "hidden" }}>
        {ar ? (
          <>
            <div className="lw1">دبل</div>
            <div className="lw2">إسبريسو</div>
          </>
        ) : (
          <>
            <div className="lw1"><em>D</em>ouble</div>
            <div className="lw2">espresso</div>
          </>
        )}
      </div>

      {/* Fixed Top Controls */}
      <div className="latte-nav">
        <span className="wordmark">
          <img src="/brand/logos/logo-new-black.png" alt="Karak Mqanes كرك مقانيص" />
        </span>
        {!details && (
          <button
            type="button"
            className="latte-inspect"
            disabled={!ready}
            aria-pressed={inspecting}
            onClick={() => ctrlRef.current?.inspectLayers()}
          >
            {inspecting ? <Play size={14} fill="currentColor" /> : <Layers size={16} />}
            <span>{inspecting ? (ar ? "متابعة" : "Resume") : ar ? "الطبقات" : "Layers"}</span>
          </button>
        )}
        <button
          ref={bagRef}
          type="button"
          className="latte-bag"
          disabled={!basket.count}
          aria-label={(ar ? "عرض السلة" : "View basket") + ` (${basket.count})`}
          onClick={onViewBasket}
        >
          <ShoppingBag size={20} />
          <strong key={basket.count}>{basket.count}</strong>
        </button>
        <button
          type="button"
          className="latte-circle"
          onClick={onClose}
          aria-label={ar ? "إغلاق" : "Close item details"}
        >
          <X size={20} />
        </button>
      </div>

      {/* Editorial Copy Layers */}
      <div className="latte-copy-layer" inert={details}>
        {/* Beat 1: Roast & Pull */}
        <div ref={beat1Ref} className="latte-beat1-left">
          <div className="latte-crumb">
            {ar ? "القائمة" : "Menu"} <span>{ar ? "‹ سبانش لاتيه" : "› Spanish Latte"}</span>
          </div>
          <h2>
            {ar ? "بارد" : "COLD"}
            <em>{ar ? "متوازن." : "CRAFT."}</em>
          </h2>
          <p>
            {ar
              ? "جرعة إسبريسو مزدوجة طازجة تُصب فوق حليب بارد وحليب مكثّف محلّى بالكمية المثالية."
              : "A fresh double espresso pulled to order, poured slow over chilled milk and sweetened condensed cream."}
          </p>
          <div className="latte-meta">
            <strong><Price value={activeUnitPrice} /></strong>
            <span><Clock size={14} /> {prepTime}</span>
          </div>
        </div>

        {/* Beat 2: Sweeten & Layer (Exact Barista Sequence!) */}
        <div ref={beat2Ref} className="latte-beat2-copy" style={{ opacity: 0, visibility: "hidden" }}>
          <div className="latte-crumb">
            {ar ? "التحضير" : "Method"} <span>{ar ? "‹ الترتيب الأصلي" : "› Exact order"}</span>
          </div>
          <div className="ghost">{ar ? "حلاوة" : "Sweeten"}</div>
          <h3>{ar ? "طبقة فوق طبقة." : "LAYER BY LAYER."}</h3>
          <p>
            {ar
              ? "نبدأ بالحليب المكثّف في القاع، ثم الحليب البارد، ثم الثلج النقي قبل صب الإسبريسو."
              : "Sweetened condensed milk first, then cold whole milk, then crystal ice — ready for the espresso float."}
          </p>
          <div className="latte-steps-pill">
            <span ref={(el) => { stepRefs.current[0] = el; }}>{ar ? "١. مكثّف" : "1. Condensed"}</span>
            <span ref={(el) => { stepRefs.current[1] = el; }}>{ar ? "٢. حليب بارد" : "2. Cold milk"}</span>
            <span ref={(el) => { stepRefs.current[2] = el; }}>{ar ? "٣. ثلج" : "3. Ice"}</span>
          </div>
        </div>

        {/* Beat 3: Double SIP / SIP (Matcha tribute) */}
        <div ref={sipRef} className="latte-beat3-sip" style={{ opacity: 0, visibility: "hidden" }}>
          <div className="latte-crumb">
            {ar ? "اللمسة الأخيرة" : "Finish"} <span>{ar ? "‹ إسبريسو مزدوج" : "› Double shot"}</span>
          </div>
          <div className="sip-row">
            <div className="sip-dark">{ar ? "رَشفة" : "SIP"}</div>
            <div className="sip-light">{ar ? "مُخمليّة" : "SIP"}</div>
          </div>
        </div>

        {/* 4 Discrete Live Layer Leader Lines */}
        {LATTE_NOTES.map((note, i) => (
          <div
            key={note.id}
            ref={(el) => { noteRefs.current[i] = el; }}
            className="latte-note"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <span className="latte-note-text" dir={ar ? "rtl" : "ltr"}>
              <strong>{ar ? note.ar : note.en}</strong>
              <small>{ar ? note.detailAr : note.detailEn}</small>
            </span>
          </div>
        ))}
      </div>

      {/* Beat 4: Matcha-inspired "CHOOSE YOUR POUR" Format Cards */}
      <div ref={shopRef} className="latte-shop" data-in="false" data-live="false" inert={details}>
        <div className="latte-shop-head">
          <h2 className="latte-bz" style={{ ["--d" as string]: "0s" }}>
            <span className="wd latte-bz" style={{ ["--d" as string]: "0s" }}>{ar ? "اختر" : "FIND"}</span>
            <span className="wd latte-bz" style={{ ["--d" as string]: "0.08s" }}>{ar ? "كوبك" : "YOUR"}</span>
            <span className="wd latte-bz" style={{ ["--d" as string]: "0.16s" }}>{ar ? "المفضّل" : "POUR"}</span>
          </h2>
        </div>

        {/* Botanical swoosh + popping 4-point crema stars (Matcha Beat 4!) */}
        <svg viewBox="0 0 560 230" className="latte-swoosh" fill="none" aria-hidden="true">
          <path
            className="ln"
            pathLength="1"
            d="M330 36 C400 0 470 20 440 58 C400 104 300 92 250 128 C200 164 120 170 70 192"
            stroke="#3a2114"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path className="st" style={{ ["--d" as string]: "0.48s" }} fill="#b87d44" d="M378 30 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z" />
          <path className="st" style={{ ["--d" as string]: "0.62s" }} fill="#3a2114" d="M72 182 l3 -10 l3 10 l10 3 l-10 3 l-3 10 l-3 -10 l-10 -3z" />
          <path className="st" style={{ ["--d" as string]: "0.55s" }} fill="#e3b23c" d="M510 88 l4 -16 l4 16 l15 4 l-15 4 l-4 16 l-4 -16 l-15 -4z" />
        </svg>

        <div className="latte-cards">
          {LATTE_FORMATS.map((fmt, idx) => {
            const matched = item.sizes.find((s) => s.label === fmt.sizeLabel);
            const fmtPrice = formatPriceForSize(matched);
            return (
              <button
                key={fmt.sizeLabel}
                type="button"
                data-slot={fmt.slot}
                data-selected={selectedSize === fmt.sizeLabel}
                className="latte-card latte-bz"
                style={{ ["--d" as string]: `${0.10 + idx * 0.06}s` }}
                onClick={() => {
                  setSelectedSize(fmt.sizeLabel);
                  ctrlRef.current?.setDetails(true);
                }}
              >
                <div className="latte-card-kicker">
                  <span>{ar ? fmt.kickerAr : fmt.kickerEn}</span>
                  <span><Price value={fmtPrice} /></span>
                </div>
                <div
                  className="latte-card-thumb"
                  style={{
                    backgroundImage: 'url("/spanish-latte/formats-sheet.webp")',
                    backgroundPosition: fmt.cropPos,
                  }}
                />
                <h4>{ar ? fmt.titleAr : fmt.titleEn}</h4>
                <p>{ar ? fmt.subAr : fmt.subEn}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Transport Controls */}
      <div className="latte-controls" inert={details}>
        <div className="latte-transport" dir="ltr">
          <button
            type="button"
            className="latte-circle"
            aria-label={mode === "playing" ? "Pause" : finished ? "Replay" : "Play"}
            disabled={!ready}
            onClick={() => ctrlRef.current?.toggle()}
          >
            {mode === "playing" ? (
              <Pause size={15} fill="currentColor" />
            ) : finished ? (
              <RotateCcw size={17} />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
          </button>
          <input
            ref={railRef}
            type="range"
            min={0}
            max={LATTE_DURATION}
            step={0.01}
            defaultValue={0}
            disabled={!ready}
            aria-label={ar ? "تقدّم العرض" : "Spanish Latte preparation timeline"}
            onPointerDown={() => ctrlRef.current?.pause()}
            onInput={(e) => ctrlRef.current?.seek(e.currentTarget.valueAsNumber, true)}
          />
          <span className="latte-duration" aria-hidden="true">
            <time ref={clockRef}>0:00</time> / 0:{LATTE_DURATION}
          </span>
        </div>

        <button
          ref={detailsBtnRef}
          type="button"
          className="latte-more"
          disabled={!ready}
          aria-expanded={details}
          aria-controls={`${item.id}-details`}
          onClick={() => ctrlRef.current?.setDetails(true)}
        >
          {finished ? (ar ? "اطلب الآن" : "Order details") : ar ? "التفاصيل" : "Details"}
          <ArrowDown size={16} />
        </button>
      </div>

      {!ready && (
        <div className="latte-loading" role="status">
          {ar ? "جارٍ تحضير العرض…" : "Preparing the pour…"}
        </div>
      )}

      {/* Slide-up Cream Details & Real Basket Sheet */}
      <section
        id={`${item.id}-details`}
        className="latte-sheet"
        inert={!details}
        aria-label={ar ? "تفاصيل المنتج" : "Product details"}
      >
        <div className="latte-sheet-grab" aria-hidden="true" />
        <div className="latte-sheet-inner">
          <button
            ref={backBtnRef}
            type="button"
            className="sheet-collapse"
            aria-label={ar ? "العودة للعرض" : "Back to animation"}
            onClick={() => ctrlRef.current?.setDetails(false)}
          >
            <ChevronDown size={22} />
          </button>

          <div>
            <h2>{ar ? item.nameAr : item.name}</h2>
            <p className="latte-sheet-desc">{ar ? item.descriptionAr : item.description}</p>
            <div className="latte-size-row" role="group" aria-label={ar ? "اختر الحجم" : "Choose size"}>
              {item.sizes.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  aria-pressed={selectedSize === s.label}
                  className="latte-size-btn"
                  onClick={() => setSelectedSize(s.label)}
                >
                  {ar ? s.labelAr ?? s.label : s.label} · <Price value={formatPriceForSize(s)} />
                </button>
              ))}
            </div>
          </div>

          <ul className="latte-recipe-list" aria-label={ar ? "المكونات والنسب" : "Ingredients and ratios"}>
            {RECIPE_THUMBS.map((rec) => (
              <li key={rec.id}>
                <div className="thumb">
                  <img src={rec.src} alt="" />
                </div>
                <strong>{ar ? rec.ar : rec.en}</strong>
                <small>{ar ? rec.qtyAr : rec.qtyEn}</small>
              </li>
            ))}
          </ul>

          <div className="burger-purchase">
            <Quantity value={quantity} change={setQuantity} />
            <button
              type="button"
              className="burger-add"
              data-added={added}
              disabled={added}
              onClick={handleAdd}
            >
              <span aria-live="polite">
                {added ? (
                  <>
                    <Check size={20} />
                    {ar ? "تمت الإضافة" : "Added to basket"}
                  </>
                ) : (
                  <>
                    <ShoppingBag size={19} />
                    {ar ? "أضف إلى السلة" : "Add to basket"}
                    <span className="basket-price">
                      <Price value={total(item, quantity, activeUnitPrice)} />
                    </span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </section>

      <span ref={flightRef} aria-hidden="true" className="bag-flight">
        <ShoppingBag size={17} />
      </span>
    </div>
  );
}

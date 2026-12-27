"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check, ChevronDown, Clock, Pause, Play, RotateCcw, ShoppingBag, X } from "lucide-react";
import { Price, useArabic } from "../Language";
import { duration } from "./motion";
import { playStory, type Playback } from "./player";
import { prepareBurger } from "./stage";
import { Quantity, total, type Basket } from "./Basket";
import "./story.css";

interface StoryProps {
  basket: Basket;
  onClose: () => void;
  onViewBasket: () => void;
  onUnavailable: () => void;
}

export default function BurgerStory({ basket, onClose, onViewBasket, onUnavailable }: StoryProps) {
  const ar = useArabic();
  const { item, count, update } = basket;
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<ReturnType<typeof playStory> | null>(null);
  const [state, setState] = useState<Playback>("loading");
  const [details, showDetails] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const flight = useRef<HTMLSpanElement>(null);
  const bag = useRef<HTMLButtonElement>(null);
  const ready = state !== "loading";
  const finished = state === "finished";
  const actions = ar
    ? { playing: "إيقاف مؤقت", finished: "إعادة العرض", paused: "تشغيل", loading: "جارٍ التحميل…" }
    : { playing: "Pause", finished: "Replay", paused: "Play", loading: "Loading…" };

  useEffect(() => {
    let disposed = false;
    Promise.all([prepareBurger(), import("./surfaces")])
      .then(([images, { createRenderer }]) => {
        if (disposed) return;
        const scene = root.current!;
        const renderer = createRenderer(scene.querySelectorAll("canvas")[1], images[1]);
        player.current = playStory(scene, images, renderer, setState, showDetails);
      })
      .catch(() => {
        if (!disposed) onUnavailable();
      });
    return () => {
      disposed = true;
      player.current?.destroy();
      player.current = null;
    };
  }, [onUnavailable]);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1300);
    return () => window.clearTimeout(timer);
  }, [added]);

  function addToBasket() {
    update(count + quantity);
    setAdded(true);
    setQuantity(1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const token = flight.current!,
      destination = bag.current!.getBoundingClientRect();
    const start = token.getBoundingClientRect();
    const dx = destination.left + destination.width / 2 - start.left - start.width / 2;
    const dy = destination.top + destination.height / 2 - start.top - start.height / 2;
    token.animate(
      [
        { transform: "scale(.6)", opacity: 0 },
        { transform: "translateY(-40px) scale(1.06)", opacity: 1, offset: 0.17 },
        {
          transform: "translate(" + dx * 0.32 + "px," + dy * 0.7 + "px) scale(.88)",
          opacity: 1,
          offset: 0.57,
        },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.38)", opacity: 0 },
      ],
      { duration: 660, easing: "cubic-bezier(.4,0,.25,1)" },
    );
  }

  const layers = ar
    ? ["خبز بالسمسم", "صلصة مقانيص", "خس طازج", "جبنة شيدر", "لحم مشوي"]
    : ["Sesame bun", "House sauce", "Crisp lettuce", "Cheddar", "Grilled beef"];
  const name = ar ? item.nameAr : item.name;
  const viewLabel = ar ? "عرض السلة" : "View basket";
  return (
    <div ref={root} className="burger-story" data-details={details} data-finished={finished}>
      <div className="burger-scene" aria-hidden="true">
        <canvas />
        <canvas />
        <canvas />
        {layers.map((label) => (
          <div className="burger-note" key={label}>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="burger-nav">
        <span className="wordmark">
          <img src="/brand/logos/logo-new-white.png" alt="Karak Mqanes كرك مقانيص" />
        </span>
        <button
          ref={bag}
          type="button"
          className="burger-bag"
          disabled={!count}
          aria-label={viewLabel + " (" + count + ")"}
          onClick={onViewBasket}
        >
          <ShoppingBag size={21} />
          <strong key={count}>{count}</strong>
        </button>
        <button
          type="button"
          className="burger-circle"
          onClick={onClose}
          aria-label={ar ? "إغلاق" : "Close item details"}
        >
          <X size={21} />
        </button>
      </div>
      <div className="burger-controls" inert={details}>
        <h2>{name}</h2>
        <div className="burger-transport" dir="ltr">
          <button
            type="button"
            className="burger-circle"
            aria-label={actions[state]}
            title={actions[state]}
            disabled={!ready}
            onClick={() => player.current?.toggle()}
          >
            {state === "playing" ? (
              <Pause size={15} fill="currentColor" />
            ) : finished ? (
              <RotateCcw size={18} />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.01}
            defaultValue={0}
            disabled={!ready}
            aria-label={ar ? "تقدّم العرض" : "Burger animation timeline"}
            onPointerDown={() => player.current?.pause()}
            onInput={(event) => player.current?.seek(event.currentTarget.valueAsNumber, true)}
          />
        </div>
        <button
          type="button"
          className="burger-more"
          disabled={!ready}
          aria-expanded={details}
          aria-controls="beef-details"
          onClick={() => player.current?.setDetails(true)}
        >
          {finished ? (ar ? "مرّر للتفاصيل" : "Scroll for details") : ar ? "التفاصيل" : "Details"}
          <ArrowDown size={17} />
        </button>
      </div>
      {!ready && (
        <div className="burger-loading" role="status">
          {actions.loading}
        </div>
      )}
      <section
        className="burger-sheet"
        id="beef-details"
        inert={!details}
        aria-label={ar ? "تفاصيل المنتج" : "Product details"}
      >
        <div className="burger-sheet-inner">
          <button
            className="sheet-collapse"
            type="button"
            aria-label={ar ? "العودة للعرض" : "Back to animation"}
            onClick={() => player.current?.setDetails(false)}
          >
            <ChevronDown size={22} />
          </button>
          <div className="burger-summary">
            <h2>{name}</h2>
            <span>
              <Clock size={15} /> {ar ? item.time.replace(/mins?/, "دقائق") : item.time}
            </span>
          </div>
          <p>{ar ? item.descriptionAr : item.description}</p>
          <div className="burger-purchase">
            <Quantity value={quantity} change={setQuantity} />
            <button
              type="button"
              className="burger-add"
              data-added={added}
              disabled={added}
              onClick={addToBasket}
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
                      <Price value={total(item, quantity)} />
                    </span>
                  </>
                )}
              </span>
            </button>
            <span ref={flight} aria-hidden="true" className="bag-flight">
              <ShoppingBag size={17} />
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

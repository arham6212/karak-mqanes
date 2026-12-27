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
import type { HomeMenuItem } from "@/lib/types";
import { duration, type BurgerRecipe, type Layer } from "./motion";
import { playStory, type Playback } from "./player";
import { prepareBurger } from "./stage";
import { Quantity, total, type Basket } from "./Basket";
import "./story.css";

interface StoryProps {
  item: HomeMenuItem;
  recipe: BurgerRecipe;
  basket: Basket;
  onClose: () => void;
  onViewBasket: () => void;
  onUnavailable: () => void;
}

// Use the same atlas crops as the animated meshes for the menu thumbnails.
function Ingredient({ atlas, crop }: { atlas: string; crop: Layer["crop"] }) {
  const [left, top, w, h] = crop;
  return (
    <span
      className="ingredient-image"
      aria-hidden="true"
      style={{
        aspectRatio: w + "/" + h,
        backgroundImage: `url("${atlas}")`,
        backgroundSize: 102400 / w + "% " + 204800 / h + "%",
        backgroundPosition: (left / (1024 - w)) * 100 + "% " + (top / (2048 - h)) * 100 + "%",
      }}
    />
  );
}

export default function BurgerStory({ item, recipe, basket, onClose, onViewBasket, onUnavailable }: StoryProps) {
  const ar = useArabic();
  const { count, counts, update } = basket;
  const layers = recipe.layers.slice(1).reverse();
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<ReturnType<typeof playStory> | null>(null);
  const [state, setState] = useState<Playback>("loading");
  const [details, showDetails] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const flight = useRef<HTMLSpanElement>(null);
  const bag = useRef<HTMLButtonElement>(null);
  const detailsButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const ready = state !== "loading";
  const finished = state === "finished";
  const actions = ar
    ? {
        playing: "إيقاف مؤقت",
        finished: "إعادة العرض",
        paused: "تشغيل",
        layers: "تشغيل",
        loading: "جارٍ التحميل…",
      }
    : { playing: "Pause", finished: "Replay", paused: "Play", layers: "Play", loading: "Loading…" };
  const inspecting = state === "layers";
  const prepTime = ar ? item.time.replace(/mins?/, parseInt(item.time) > 10 ? "دقيقة" : "دقائق") : item.time;

  useEffect(() => {
    let disposed = false;
    Promise.all([prepareBurger(recipe), import("./surfaces")])
      .then(([images, { createRenderer }]) => {
        if (disposed) return;
        const scene = root.current!;
        const renderer = createRenderer(scene.querySelectorAll("canvas")[1], images[1]);
        player.current = playStory(scene, recipe, images, renderer, setState, showDetails);
      })
      .catch(() => {
        if (!disposed) onUnavailable();
      });
    return () => {
      disposed = true;
      player.current?.destroy();
      player.current = null;
    };
  }, [recipe, onUnavailable]);

  useEffect(() => {
    // Opening or closing the panel makes the originating control inert.
    if (!player.current) return;
    const button = details ? backButton : detailsButton;
    button.current?.focus({ preventScroll: true });
  }, [details]);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1300);
    return () => window.clearTimeout(timer);
  }, [added]);

  function addToBasket(event: React.MouseEvent<HTMLButtonElement>) {
    update(item.id, (counts[item.id] ?? 0) + quantity);
    setAdded(true);
    setQuantity(1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const token = flight.current!,
      destination = bag.current!.getBoundingClientRect();
    const start = event.currentTarget.getBoundingClientRect();
    const x = start.left + start.width / 2;
    const y = start.top + start.height / 2;
    token.style.left = x + "px";
    token.style.top = y + "px";
    const dx = destination.left + destination.width / 2 - x;
    const dy = destination.top + destination.height / 2 - y;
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

  const name = ar ? item.nameAr : item.name;
  const [title, ...subtitle] = name.split(" ");
  const viewLabel = ar ? "عرض السلة" : "View basket";
  return (
    <div ref={root} className="burger-story" data-details={details} data-finished={finished}>
      <div className="burger-scene" aria-hidden="true">
        <canvas />
        <canvas />
        <canvas />
        {layers.map(({ id, label: [en, arabic] }) => (
          <div className="burger-note" key={id}>
            <span dir={ar ? "rtl" : "ltr"}>{ar ? arabic : en}</span>
          </div>
        ))}
      </div>
      <div className="burger-nav">
        <span className="wordmark">
          <img src="/brand/logos/logo-new-white.png" alt="Karak Mqanes كرك مقانيص" />
        </span>
        {!details && (
          <button
            className="burger-inspect"
            type="button"
            disabled={!ready}
            aria-pressed={inspecting}
            onClick={() => player.current?.inspectLayers()}
          >
            {inspecting ? <Play size={15} fill="currentColor" /> : <Layers size={17} />}
            <span>{inspecting ? (ar ? "متابعة" : "Resume") : ar ? "الطبقات" : "Layers"}</span>
          </button>
        )}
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
      <div className="burger-caption" data-long-title={subtitle.length > 1} inert={details}>
        <div className="burger-kicker">{ar ? (item.tag === "Popular" ? "من المفضّلات" : "الأكثر طلباً") : item.tag}</div>
        <h2>
          {title} <em>{subtitle.join(" ")}</em>
        </h2>
        <div className="burger-meta">
          <strong>
            <Price value={item.price} />
          </strong>
          <span>
            <Clock size={15} />
            {prepTime}
          </span>
        </div>
      </div>
      <div className="burger-controls" inert={details}>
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
          <span className="burger-duration" aria-hidden="true">
            <time>0:00</time> / 0:{duration}
          </span>
        </div>
        <button
          type="button"
          ref={detailsButton}
          className="burger-more"
          disabled={!ready}
          aria-expanded={details}
          aria-controls={item.id + "-details"}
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
        id={item.id + "-details"}
        inert={!details}
        aria-label={ar ? "تفاصيل المنتج" : "Product details"}
      >
        <div className="burger-sheet-inner">
          <button
            className="sheet-collapse"
            ref={backButton}
            type="button"
            aria-label={ar ? "العودة للعرض" : "Back to animation"}
            onClick={() => player.current?.setDetails(false)}
          >
            <ChevronDown size={22} />
          </button>
          <div className="burger-information">
            <div className="burger-summary">
              <h2>{name}</h2>
              <span>
                <Clock size={15} />
                {prepTime}
              </span>
            </div>
            <p>{ar ? item.descriptionAr : item.description}</p>
          </div>
          <ul className="burger-ingredients" aria-label={ar ? "المكونات" : "Ingredients"}>
            {layers.map(({ id, crop, label: [en, arabic] }) => (
              <li key={id}>
                <div>
                  <Ingredient atlas={recipe.atlas} crop={crop} />
                </div>
                <span>{ar ? arabic : en}</span>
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
          </div>
        </div>
      </section>
      <span ref={flight} aria-hidden="true" className="bag-flight">
        <ShoppingBag size={17} />
      </span>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Clock, MapPin, Pause, Play, RotateCcw, X } from "lucide-react";
import { Price, useArabic } from "../Language";
import type { HomeMenuItem } from "@/lib/types";
import { duration, stops } from "./motion";
import { playStory, type Playback } from "./player";
import { prepareBurger } from "./stage";
import "./story.css";

interface StoryProps {
  item: HomeMenuItem;
  onClose: () => void;
  onFindBranch: () => void;
  onShowBurgers: () => void;
  onUnavailable: () => void;
}

export default function BurgerStory({
  item,
  onClose,
  onFindBranch,
  onShowBurgers,
  onUnavailable,
}: StoryProps) {
  const ar = useArabic();
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<ReturnType<typeof playStory> | null>(null);
  const [state, setState] = useState<Playback>("loading");
  const ready = state !== "loading";
  const finished = state === "finished";
  const playing = state === "playing";
  const actions = ar
    ? { playing: "إيقاف مؤقت", finished: "إعادة العرض", paused: "تشغيل", loading: "جارٍ التحميل…" }
    : { playing: "Pause", finished: "Replay", paused: "Play", loading: "Loading…" };
  const action = actions[state];

  useEffect(() => {
    let disposed = false;
    Promise.all([prepareBurger(), import("./surfaces")])
      .then(([images, { createRenderer }]) => {
        if (disposed) return;
        const scene = root.current!;
        const renderer = createRenderer(scene.querySelectorAll("canvas")[1], images[1]);
        player.current = playStory(scene, images, renderer, setState);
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

  const layers = ar
    ? ["خبز بالسمسم", "صلصة مقانيص", "خس طازج", "لحم وشيدر"]
    : ["Sesame bun", "House sauce", "Crisp lettuce", "Beef & cheddar"];
  const range = ar
    ? ["بيري", "ماغنوم", "لحم", "جنغل", "تشيبوتل", "الكمأة"]
    : ["Beri Beef", "Magnum", "Beef", "Jungle Crispy", "Chipotle", "Truffle"];
  const chapters = ar ? ["التحضير", "الطبقات", "الجبن", "البرجر"] : ["Build", "Layers", "Pour", "Line-up"];

  return (
    <div ref={root} className="burger-story">
      <canvas aria-hidden="true" />
      <canvas aria-hidden="true" />
      <div className="burger-nav">
        <span className="wordmark">
          <img src="/brand/logos/logo-new-white.png" alt="Karak Mqanes كرك مقانيص" />
        </span>
        <button
          type="button"
          className="burger-circle"
          onClick={onClose}
          aria-label={ar ? "إغلاق" : "Close item details"}
        >
          <X size={22} />
        </button>
      </div>
      <div className="burger-title">
        <h2>
          {ar ? "برجر" : "Beef"} <em>{ar ? "لحم" : "Burger"}</em>
        </h2>
        <p>{ar ? item.descriptionAr : item.description}</p>
        <div className="burger-info">
          <strong>
            <Price value={item.price} />
          </strong>
          <span>
            <Clock size={15} /> {ar ? item.time.replace(/mins?/, "دقائق") : item.time}
          </span>
        </div>
      </div>
      <div aria-hidden="true">
        {layers.map((label) => (
          <div className="burger-note" key={label}>
            <span>{label}</span>
          </div>
        ))}
        {range.map((name) => (
          <span className="burger-tag" key={name}>
            {name}
          </span>
        ))}
      </div>
      <div className="burger-outro" aria-hidden={!finished}>
        <h2>
          {ar ? "تشكيلة" : "Our"} <em>{ar ? "البرجر" : "burgers"}</em>
        </h2>
      </div>
      <div className="burger-controls">
        <div className="burger-transport" dir="ltr">
          <button
            type="button"
            className="burger-circle"
            aria-label={action}
            title={action}
            disabled={!ready}
            onClick={() => player.current?.toggle()}
          >
            {playing ? (
              <Pause size={17} fill="currentColor" />
            ) : finished ? (
              <RotateCcw size={19} />
            ) : (
              <Play size={17} fill="currentColor" />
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
          <span>
            <time>0:00</time> / 0:{duration}
          </span>
        </div>
        <div className="burger-chapters" dir="ltr">
          {chapters.map((text, i) => (
            <button
              type="button"
              key={text}
              disabled={!ready}
              onClick={() => player.current?.seek(stops[i], true)}
            >
              {text}
            </button>
          ))}
        </div>
        {finished ? (
          <button className="button button-primary" type="button" onClick={onShowBurgers}>
            {ar ? "تصفح البرجر" : "View burgers"} <ArrowRight size={18} />
          </button>
        ) : (
          <button type="button" className="button button-primary" onClick={onFindBranch}>
            <MapPin size={17} /> {ar ? "ابحث عن فرع" : "Find a branch"}
          </button>
        )}
      </div>
      {!ready && (
        <div className="burger-loading" role="status">
          {actions.loading}
        </div>
      )}
    </div>
  );
}

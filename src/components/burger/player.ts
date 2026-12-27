import { clamp, duration, ease, frameAt, revealTime, type Frame } from "./motion";
import { drawStage, drawCover } from "./stage";
import type { Renderer } from "./surfaces";

export type Playback = "loading" | "playing" | "paused" | "finished";
const labelLayers = [6, 5, 4, 2, 1];

function captions(root: HTMLElement) {
  const notes = Array.from(root.querySelectorAll<HTMLElement>(".burger-note"));
  const rail = root.querySelector<HTMLInputElement>("input")!;
  return ({ t, w, phone, pieces, labels }: Frame) => {
    if (labels || notes[0].style.opacity !== "0") {
      notes.forEach((note, i) => {
        const piece = pieces[labelLayers[i]];
        const start = piece.x + piece.w * 0.5 + w * 0.014;
        const span = w * (phone ? 0.705 : 0.728) - start;
        const progress = ease(labels, 0.084 * i, 0.64 + 0.084 * i);
        note.style.transform = "translate3d(" + start + "px," + piece.y + "px,0)";
        note.style.setProperty("--stem", Math.max(0, span) * progress + "px");
        note.style.opacity = String(progress);
      });
    }
    rail.value = String(t);
    rail.style.setProperty("--progress", (t / duration) * 100 + "%");
  };
}

export function playStory(
  root: HTMLElement,
  images: HTMLImageElement[],
  renderer: Renderer,
  status: (mode: Playback) => void,
  showDetails: (shown: boolean) => void,
) {
  const [back, front, packaging] = root.querySelectorAll("canvas");
  const stage = back.getContext("2d", { alpha: false })!;
  const cover = packaging.getContext("2d")!;
  const annotate = captions(root);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playing = !reduced,
    details = false,
    coverVisible = false;
  let current = reduced ? revealTime : 0;
  let target = current,
    raf = 0,
    previous = 0,
    w = 0,
    h = 0;

  function request() {
    if (!raf) raf = requestAnimationFrame(render);
  }
  function render(now: number) {
    raf = 0;
    if (!w || !h) return;
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    if (playing) {
      current = target = Math.min(current + dt, duration);
    } else {
      current += (target - current) * (1 - Math.exp(-dt * 19));
      if (Math.abs(current - target) < 0.001) current = target;
    }
    if (current === duration && target === duration) {
      playing = false;
      status("finished");
    }
    const frame = frameAt(current, w, h);
    drawStage(stage, images, frame);
    renderer.draw(frame);
    if (frame.slide || coverVisible) drawCover(cover, images, frame);
    coverVisible = !!frame.slide;
    annotate(frame);
    if (playing || target !== current) request();
    else previous = 0;
  }
  function resize() {
    w = root.clientWidth;
    h = root.clientHeight;
    if (!w || !h) return;
    for (const canvas of [back, front, packaging]) {
      const maxPixels = canvas === front ? 3300000 : 1800000;
      const scale = Math.min(devicePixelRatio, 2, Math.sqrt(maxPixels / (w * h)));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    request();
  }
  function seek(time: number, direct = false) {
    target = clamp(time / duration) * duration;
    if (direct || reduced) current = target;
    playing = false;
    status(current === duration && target === duration ? "finished" : "paused");
    request();
  }
  function toggle() {
    if (!playing && current === duration) current = target = 0;
    playing = !playing;
    target = current;
    status(playing ? "playing" : "paused");
    request();
  }
  function setDetails(shown: boolean) {
    if (details === shown) return;
    details = shown;
    if (shown) seek(current, true);
    showDetails(shown);
  }
  // Packing is a deliberate resting point. A further movement opens the
  // product sheet. Swiping down closes it before rewinding the animation.
  function scroll(event: WheelEvent) {
    if (event.ctrlKey || !event.deltaY) return;
    if (details) {
      const panel = root.querySelector(".burger-sheet")!;
      if (event.deltaY < -5 && panel.scrollTop <= 0) setDetails(false);
      return;
    }
    event.preventDefault();
    if (current === duration && event.deltaY > 0) {
      setDetails(true);
      return;
    }
    const distance = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? h : 1);
    seek(target + (distance * duration) / (h * 4));
  }
  let start: { y: number; time: number; sheet: boolean } | undefined;
  function down(event: PointerEvent) {
    if (!event.isPrimary || (event.target as HTMLElement).closest("button,input")) return;
    if (details && root.querySelector(".burger-sheet")!.scrollTop > 0) return;
    root.setPointerCapture(event.pointerId);
    start = { y: event.clientY, time: current, sheet: details };
  }
  function drag(event: PointerEvent) {
    if (!start || !event.isPrimary) return;
    const dy = start.y - event.clientY;
    if (start.sheet) {
      if (dy < -40) {
        setDetails(false);
        start = undefined;
      }
    } else if (dy > 28 && start.time === duration) {
      setDetails(true);
      start = undefined;
    } else if (Math.abs(dy) > 4) seek(start.time + (dy * duration) / (h * 1.4));
  }
  function up() {
    start = undefined;
  }
  function keys(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (details) {
      if (event.key === "PageUp" || event.key === "ArrowUp") {
        event.preventDefault();
        setDetails(false);
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
      case "PageDown":
        if (current === duration) setDetails(true);
        else seek(target + (event.key === "PageDown" ? 3 : 0.5));
        break;
      case "ArrowRight":
        seek(target + 0.5);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        seek(target - 0.5);
        break;
      case "Home":
        seek(0, true);
        break;
      case "End":
        seek(duration, true);
        break;
      case " ":
        if (event.target instanceof HTMLButtonElement) return;
        toggle();
        break;
      case "k":
        toggle();
        break;
      default:
        return;
    }
    event.preventDefault();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  status(playing ? "playing" : "paused");
  root.addEventListener("wheel", scroll, { passive: false });
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", drag);
  root.addEventListener("lostpointercapture", up);
  root.addEventListener("keydown", keys);
  return {
    toggle,
    seek,
    setDetails,
    pause() {
      seek(current, true);
    },
    destroy() {
      observer.disconnect();
      cancelAnimationFrame(raf);
      root.removeEventListener("wheel", scroll);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", drag);
      root.removeEventListener("lostpointercapture", up);
      root.removeEventListener("keydown", keys);
      renderer.destroy();
    },
  };
}

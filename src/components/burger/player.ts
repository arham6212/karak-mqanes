import { clamp, duration, ease, frameAt, stops, type Frame } from "./motion";
import { drawStage } from "./stage";
import type { Renderer } from "./surfaces";

export type Playback = "loading" | "playing" | "paused" | "finished";

// Positions on the photographed plinths, in left-to-right picture order.
const positions = [
  [0.107, 0.531],
  [0.28, 0.44],
  [0.428, 0.53],
  [0.58, 0.38],
  [0.74, 0.55],
  [0.9, 0.448],
];
const labelLayers = [5, 4, 3, 1];

function captions(root: HTMLElement) {
  const notes = Array.from(root.querySelectorAll<HTMLElement>(".burger-note"));
  const tags = Array.from(root.querySelectorAll<HTMLElement>(".burger-tag"));
  const title = root.querySelector<HTMLElement>(".burger-title")!;
  const outro = root.querySelector<HTMLElement>(".burger-outro")!;
  const rail = root.querySelector<HTMLInputElement>("input")!;
  const clock = root.querySelector<HTMLElement>("time")!;
  const chapters = Array.from(root.querySelectorAll<HTMLButtonElement>(".burger-chapters button"));
  let active = -1;
  return (frame: Frame) => {
    const { t, w, phone, pieces, labels, plateW, plateH, plateY, land } = frame;
    const clear = phone
      ? 1 - ease(t, 2.91, 3.33) + ease(t, 7.19, 7.73) - ease(t, 10.32, 11.15)
      : 1 - ease(t, 4.27, 4.87) + ease(t, 5.96, 6.64) - ease(t, 13.77, 14.46);
    title.style.opacity = String(clamp(clear));
    outro.style.opacity = String(ease(land, 0.48, 0.98));
    if (labels || notes[0].style.opacity !== "0") {
      notes.forEach((note, i) => {
        const piece = pieces[labelLayers[i]];
        const start = piece.x + piece.w * 0.5 + w * 0.014;
        const span = w * (phone ? 0.715 : 0.741) - start;
        const progress = ease(labels, 0.1 * i, 0.66 + 0.1 * i);
        note.style.transform = "translate3d(" + start + "px," + piece.y + "px,0)";
        note.style.setProperty("--stem", Math.max(0, span) * progress + "px");
        note.style.opacity = String(progress);
      });
    }
    if (land || tags[0].style.opacity !== "0") {
      tags.forEach((tag, i) => {
        const [u, v] = positions[i];
        const x = (w - plateW) / 2 + u * plateW;
        const y = plateY + v * plateH;
        tag.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-100%)";
        tag.style.opacity = String(ease(land, 0.68 + i * 0.035, 0.825 + i * 0.035));
      });
    }
    rail.value = String(t);
    rail.style.setProperty("--progress", (t / duration) * 100 + "%");
    const stamp = "0:" + String(Math.floor(t)).padStart(2, "0");
    if (clock.textContent !== stamp) clock.textContent = stamp;
    const section = t < 6.5 ? 0 : t < 10 ? 1 : t < 14.6 ? 2 : 3;
    if (active !== section) {
      chapters[active]?.removeAttribute("aria-current");
      chapters[section].setAttribute("aria-current", "step");
      active = section;
    }
  };
}

// The stage, mesh renderer and DOM share a single clock. No callbacks from a
// previous shot, tween queues, frame decoding or React updates in the hot path.
export function playStory(
  root: HTMLElement,
  images: HTMLImageElement[],
  renderer: Renderer,
  status: (mode: Playback) => void,
) {
  const [back, front] = root.querySelectorAll("canvas");
  const stage = back.getContext("2d", { alpha: false })!;
  const annotate = captions(root);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playing = !reduced;
  let current = reduced ? stops[1] : 0;
  let target = current;
  let raf = 0;
  let previous = 0;
  let w = 0,
    h = 0;

  function request() {
    if (!raf) raf = requestAnimationFrame(render);
  }
  function render(now: number) {
    raf = 0;
    if (!w || !h) return;
    // Avoid jumping across a landing when the tab was hidden or resized.
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    if (playing) {
      current = target = Math.min(current + dt, duration);
      if (current === duration) {
        playing = false;
        status("finished");
      }
    } else {
      current += (target - current) * (1 - Math.exp(-dt * 21));
      if (Math.abs(current - target) < 0.001) {
        current = target;
        if (current === duration) status("finished");
      }
    }
    const frame = frameAt(current, w, h);
    drawStage(stage, images, frame);
    renderer.draw(frame);
    annotate(frame);
    if (playing || target !== current) request();
    else previous = 0;
  }
  function resize() {
    w = root.clientWidth;
    h = root.clientHeight;
    if (!w || !h) return;
    for (const canvas of [back, front]) {
      const maxPixels = canvas === back ? 1800000 : 3300000;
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
    if (!playing && target === duration) current = target = 0;
    playing = !playing;
    target = current;
    status(playing ? "playing" : "paused");
    request();
  }
  function scroll(event: WheelEvent) {
    if (event.ctrlKey || !event.deltaY) return;
    event.preventDefault();
    const distance = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? h : 1);
    seek(target + (distance * duration) / (h * 4));
  }
  let start: { y: number; time: number } | undefined;
  function down(event: PointerEvent) {
    if ((event.target as HTMLElement).closest("button,input") || !event.isPrimary) return;
    root.setPointerCapture(event.pointerId);
    start = { y: event.clientY, time: current };
  }
  function drag(event: PointerEvent) {
    if (start && event.isPrimary && Math.abs(event.clientY - start.y) > 4)
      seek(start.time + ((start.y - event.clientY) * duration) / (h * 1.4));
  }
  function up() {
    start = undefined;
  }
  function keys(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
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

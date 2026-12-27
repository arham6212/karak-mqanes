import assert from "node:assert/strict";
import { test } from "node:test";
import { burgerRecipes, frameAt as sampleFrame, duration, revealTime } from "../src/components/burger/motion.ts";

const screens = [
  [1440, 900],
  [859, 734],
  [768, 1024],
  [390, 844],
  [375, 667],
  [320, 600],
  [568, 320],
  [844, 390],
];

const stacks = {
  "beef-burger": ["base", "beef", "cheddar", "tomato", "lettuce", "sauce", "bun"],
  "magnum-chicken-burger": ["base", "mayo", "slaw", "pickles", "chicken", "sauce", "bun"],
};

for (const [id, stack] of Object.entries(stacks)) {
  const recipe = burgerRecipes.get(id);
  assert.ok(recipe);
  for (const [w, h] of screens) checkMotion(id, recipe, stack, w, h);
}

function checkMotion(id, recipe, stack, w, h) {
  const frameAt = (t, sheet, progress) => sampleFrame(t, w, h, sheet, progress, recipe);
  test(`${id} continuous motion at ${w} × ${h}`, () => {
    let last = frameAt(0);
    const reveal = frameAt(revealTime);
    const entrances = new Set();
    const visible = (p) => p.w > 0 && p.y + p.h * 0.5 > 0;
    assert.deepEqual(
      last.pieces.filter(visible).map((p) => p.id),
      ["base"],
    );
    // Sample at 120Hz through every impact and the handoff to the box.
    for (let sample = 1; sample <= duration * 120; sample++) {
      const frame = frameAt(sample / 120);
      for (const [index, piece] of frame.pieces.entries()) {
        const before = last.pieces[index];
        if (visible(piece)) entrances.add(piece.id);
        const travel = Math.hypot(piece.x - before.x, piece.y - before.y);
        assert.equal(piece.id, before.id);
        assert.ok(travel < 0.02 * h, `${piece.id} jumped at ${frame.t}s`);
        assert.ok(Math.abs(piece.w - before.w) < 0.02 * w);
      }
      if (frame.t >= 6.74) {
        const bun = frame.pieces.at(-1);
        assert.ok(bun.y - bun.h / 2 > 0);
      }
      if (frame.lid > 0) assert.equal(frame.settle, 1);
      assert.ok(Math.abs(frame.lidY - last.lidY) < 0.02 * h);
      last = frame;
    }
    assert.deepEqual([...entrances], stack);
    const firstLanding = frameAt(1.29);
    assert.deepEqual(
      firstLanding.pieces.filter(visible).map((p) => p.id),
      stack.slice(0, 2),
    );
    const secondLanding = frameAt(2.05);
    assert.deepEqual(
      secondLanding.pieces.filter(visible).map((p) => p.id),
      stack.slice(0, 3),
    );
    assert.equal(frameAt(2.4).pieces[2].drape, stack[2] === "cheddar" ? 1 : 0);
    assert.equal(reveal.pieces[2].drape, 0);
    assert.equal(last.lid, 1);
    assert.equal(last.x, last.boxX);
    assert.ok(last.y > last.lidY && last.y < last.boxY);
    const top = last.pieces.at(-1);
    assert.ok(last.lidY - 0.58 * last.boxW < top.y - top.h / 2);

    // Returning to the same time after the end must give the identical pose.
    assert.deepEqual(frameAt(revealTime), reveal);
    assert.equal(reveal.labels, 1);
    for (let i = 1; i < reveal.pieces.length; i++) {
      const a = reveal.pieces[i - 1],
        b = reveal.pieces[i];
      assert.ok(a.y - b.y > (a.h + b.h) / 2, `${a.id} touches ${b.id} in the reveal`);
    }
  });

  test(`${id} panel keeps the burger and box in view at ${w} × ${h}`, () => {
    const sheetHeight = h < 590 ? 120 : 300;
    for (const t of [revealTime, 11.95, duration]) {
      const full = frameAt(t);
      assert.deepEqual(frameAt(t, sheetHeight, 0), full);
      const panel = frameAt(t, sheetHeight, 1);
      assert.equal(panel.focalX, w / 2);
      assert.ok(panel.floor < h - sheetHeight);
      if (t === duration) {
        assert.equal(panel.boxX, w / 2);
        assert.equal(panel.boxY, panel.floor);
        assert.ok(panel.lidY - 0.58 * panel.boxW > 0);
      } else {
        for (const piece of panel.pieces) {
          assert.ok(piece.y - piece.h / 2 > 0);
          assert.ok(piece.y + piece.h / 2 < h - sheetHeight);
        }
      }
    }
  });
}

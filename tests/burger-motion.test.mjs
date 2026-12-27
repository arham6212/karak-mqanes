import assert from "node:assert/strict";
import { test } from "node:test";
import { frameAt, duration, stops } from "../src/components/burger/motion.ts";

const screens = [
  [1440, 900],
  [859, 734],
  [768, 1024],
  [390, 844],
  [375, 667],
  [844, 390],
];

for (const [w, h] of screens) {
  test(`Continuous burger motion at ${w} × ${h}`, () => {
    let last = frameAt(0, w, h);
    const reveal = frameAt(stops[1], w, h);
    // Sample at 120Hz, including impacts and the camera move to the plinth.
    for (let sample = 1; sample <= duration * 120; sample++) {
      const frame = frameAt(sample / 120, w, h);
      for (const [index, piece] of frame.pieces.entries()) {
        const before = last.pieces[index];
        const travel = Math.hypot(piece.x - before.x, piece.y - before.y);
        assert.equal(piece.id, before.id);
        assert.ok(travel < 0.02 * h, `${piece.id} jumped at ${frame.t}s`);
        assert.ok(Math.abs(piece.w - before.w) < 0.02 * w);
      }
      // The bun leaves frame intentionally for the bottle, but never while
      // the heading is in its way during either falling sequence.
      if (frame.t < 3 || (frame.t >= 7.25 && frame.t < 11.15)) {
        const bun = frame.pieces.at(-1);
        assert.ok(bun.y - bun.h / 2 > (frame.phone ? 0.23 : 0.06) * h);
      }
      last = frame;
    }
    assert.equal(last.land, 1);
    assert.equal(last.x, (w - last.plateW) / 2 + 0.428 * last.plateW);
    assert.equal(last.y, last.plateY + 0.838 * last.plateH);

    // Returning to the same time after the end must give the identical pose.
    assert.deepEqual(frameAt(stops[1], w, h), reveal);
    assert.equal(reveal.labels, 1);
    for (let i = 1; i < reveal.pieces.length; i++) {
      const a = reveal.pieces[i - 1],
        b = reveal.pieces[i];
      assert.ok(a.y - b.y > (a.h + b.h) / 2, `${a.id} touches ${b.id} in the reveal`);
    }
  });
}

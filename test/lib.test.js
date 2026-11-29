import assert from "node:assert/strict";
import test from "node:test";
import { FrameSequence, coarseFirst } from "../src/lib/frames.js";
import { along, smooth } from "../src/lib/scroll.js";

test("loads every frame once, ends first", () => {
  for (const n of [1, 2, 22, 56, 84]) {
    const order = coarseFirst(n);
    assert.deepEqual([...order].sort((a, b) => a - b), [...Array(n).keys()]);
    assert.equal(order[0], 0);
  }
  assert.ok(coarseFirst(84).indexOf(83) < 8);
});

test("decodes a few frames at a time, nearest first, and stops off screen", () => {
  const asked = [];
  globalThis.Worker = class {
    postMessage({ i }) {
      asked.push(i);
    }
  };
  const image = { close() {} };
  let drawn = 0;
  const film = new FrameSequence([], () => drawn++, 14);
  film.blobs = Array(84).fill({});
  film.at = 20;
  film.decodeNear();
  assert.deepEqual(asked, [20, 21, 19]);

  film.decoded({ i: 20, image });
  assert.deepEqual(asked, [20, 21, 19, 22]);
  film.at = 50;
  film.decoded({ i: 21, image });
  assert.equal(asked.at(-1), 50, "a jump is served before older requests");

  for (let n = 0; n < asked.length; n++) film.decoded({ i: asked[n], image });
  assert.ok(film.images.size <= 14);
  assert.ok(film.images.has(50));
  assert.equal(new Set(asked).size, asked.length, "nothing is decoded twice");

  const before = [asked.length, drawn];
  film.rest();
  film.decoded({ i: 60, image });
  assert.equal(film.images.size, 0);
  assert.deepEqual([asked.length, drawn], before);
});

test("the day's clock runs forward and holds at both ends", () => {
  const clock = [[0.06, 408], [0.34, 512], [0.62, 1092], [0.9, 1385]];
  assert.equal(along(clock, 0), 408);
  assert.equal(along(clock, 0.62), 1092);
  assert.equal(along(clock, 1), 1385);
  for (let p = 0.01; p <= 1; p += 0.01) {
    assert.ok(along(clock, p) >= along(clock, p - 0.01));
  }
  assert.equal(smooth(0.4, 0.6, 0.2), 0);
  assert.equal(smooth(0.4, 0.6, 0.9), 1);
});

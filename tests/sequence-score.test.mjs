import test from "node:test";
import assert from "node:assert/strict";
import { fittedDistance, sequenceProgress } from "../src/lib/sequence-score.ts";
import { homeDirectory, homeProgram } from "../src/lib/home-program.ts";
import { originalFilms } from "../src/lib/original-films.ts";

test("a normal pass gets a quiet arrival and a resolved final composition", () => {
  assert.equal(sequenceProgress(0), 0);
  assert.equal(sequenceProgress(.15), 0);
  assert.equal(sequenceProgress(.7), 1);
  assert.equal(sequenceProgress(1), 1);
  assert.equal(sequenceProgress(4), 1);
  assert.equal(sequenceProgress(-1), 0);
});
test("reversals and rapid jumps are reversible samples, never persistent intermediate state", () => {
  const forward = Array.from({length: 101}, (_, index) => sequenceProgress(index / 100));
  assert.ok(forward.every((value, index) => index === 0 || value >= forward[index - 1]));
  for (const position of [.8, .42, .01, 1, .57, 0, .42]) {
    assert.equal(sequenceProgress(position), forward[Math.round(position * 100)]);
  }
});
test("all selected native film formats fit both portrait and low landscape viewing areas", () => {
  for (const film of originalFilms) {
    const [w, h] = film.ratio.split("/").map(Number);
    const width = film.id === "texyy" ? 2.2 : 6.5;
    const height = width * h / w;
    for (const aspect of [.35, .55, 1, 1.6, 2.4, 3.4]) {
      const distance = fittedDistance(width, height, aspect);
      const frustumHeight = 2 * Math.tan(48 * Math.PI / 360) * distance;
      assert.ok(width < frustumHeight * aspect, `${film.id}: horizontal clip at ${aspect}`);
      assert.ok(height < frustumHeight, `${film.id}: vertical clip at ${aspect}`);
    }
  }
});
test("every supplied film remains discoverable and Dybde never repeats a work", () => {
 const actual = originalFilms.map(film => film.id).sort();
 assert.deepEqual([...homeDirectory].sort(), actual);
 const selected = Object.values(homeProgram.dybde).flat();
 assert.deepEqual(selected, ["ilden", "the-team", "texyy"]);
 assert.equal(new Set(selected).size, selected.length);
 assert.ok(selected.every(id => actual.includes(id)));
});

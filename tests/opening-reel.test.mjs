import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openingFilms } from "../src/lib/home-program.ts";
import { CUE, GAP, LAST_FRAME, cue, cut, due, openingProgramme, planes, release } from "../src/lib/opening-reel.ts";

// The hero edits' real lengths, from the encoder's record.
const provenance = JSON.parse(readFileSync(new URL("../public/media/klippet/provenance.json", import.meta.url), "utf8"));
const seconds = text => text.split(":").reduce((total, part) => total * 60 + Number(part), 0);
const lengths = openingFilms.map(id => seconds(provenance[`${id}-hero`].duration));

test("the hero plays each film once, changes one plane at a time and brings every film round", () => {
  const step = 1 / 60;
  let programme = openingProgramme(openingFilms.length);
  const started = { main: 0, companion: 0 };
  const entered = [];
  let lastCut = -Infinity; let closest = Infinity; let longestTrim = 0;
  for (let now = 0; now < 3600; now += step) {
    const left = { main: lengths[programme.main.film] - (now - started.main), companion: lengths[programme.companion.film] - (now - started.companion) };
    // A film that ran past its end would restart or freeze.
    for (const plane of planes) assert.ok(left[plane] > -step, `${openingFilms[programme[plane].film]} ran past its end on the ${plane} plane at ${now.toFixed(2)} s`);
    const cuts = due(left);
    for (const plane of planes) {
      const film = programme[plane].film;
      if (cuts[plane] <= LAST_FRAME) {
        programme = cut(programme, plane, film);
        assert.notEqual(programme[plane].film, film, "a plane cut to the film it just played");
        closest = Math.min(closest, now - lastCut); lastCut = now;
        longestTrim = Math.max(longestTrim, left[plane]);
        started[plane] = now; entered.push(programme[plane].film);
        programme = release(programme, plane, film);
      } else if (cuts[plane] <= CUE) programme = cue(programme, plane, film);
    }
    // One picture per film: nothing is on screen, waiting or held in two places at once.
    const layers = planes.flatMap(plane => [programme[plane].film, programme[plane].cued, programme[plane].outgoing]).filter(index => index !== null);
    assert.equal(new Set(layers).size, layers.length, `a film is in two layers at ${now.toFixed(2)} s`);
  }
  assert.ok(closest >= GAP - 2 * step, `two cuts came ${closest.toFixed(2)} s apart`);
  assert.ok(longestTrim <= GAP + step, `a film lost ${longestTrim.toFixed(2)} s of its end`);
  // The queue runs round in order, so every film returns after the other four.
  entered.forEach((film, index) => assert.equal(film, (index + 2) % openingFilms.length));
});

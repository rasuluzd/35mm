import test from "node:test";
import assert from "node:assert/strict";
import { originalFilms } from "../src/lib/original-films.ts";
import { services } from "../src/lib/services.ts";
import { workNotes } from "../src/lib/work-notes.ts";
import { sitePlacements } from "../src/lib/home-program.ts";

test("public editorial pages never duplicate a film, and placements refer to supplied work", () => {
  const known = new Set(originalFilms.map(film => film.id));
  for (const [route, ids] of Object.entries(sitePlacements)) {
    assert.equal(new Set(ids).size, ids.length, `Repeated material on ${route}`);
    for (const id of ids) assert.ok(known.has(id), `Unknown work ${id} on ${route}`);
  }
  // Three cinematic chapters and three service examples, separate from the three opening films.
  assert.deepEqual(sitePlacements["/"].slice(0, 3), ["pauserommet", "megamo", "hoang"]);
  assert.ok(sitePlacements["/"].every(id => !["ilden", "the-team", "solstreif"].includes(id)));
  assert.deepEqual(sitePlacements["/services"], services.map(service => service.examples[0]));
  assert.deepEqual(sitePlacements["/studio"], ["hoang"]);
  assert.deepEqual(sitePlacements["/contact"], []);
});
test("each service has complete content and distinct, recorded examples", () => {
  const examples = [];
  for (const service of services) {
    assert.deepEqual(sitePlacements[`/services/${service.slug}`], service.examples);
    assert.equal(service.examples.length, service.evidence.length);
    assert.ok(service.type && service.delivery.length && service.process.length);
    for (const locale of ["nb", "en"]) {
      for (const field of ["title", "lead", "intro", "summary", "occasion", "occasionBody", "contact"]) assert.ok(service[field][locale].length > 5);
      for (const item of [...service.delivery, ...service.process, ...service.evidence]) assert.ok(item[locale].length > 5);
    }
    examples.push(...service.examples);
  }
  assert.equal(new Set(examples).size, examples.length);
});
test("every work page has a distinct description in both languages", () => {
  for (const locale of ["nb", "en"]) {
    const descriptions = originalFilms.map(film => workNotes[film.id]?.[locale]);
    assert.ok(descriptions.every(text => typeof text === "string" && text.length > 45));
    assert.equal(new Set(descriptions).size, originalFilms.length);
  }
});

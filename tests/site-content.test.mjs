import test from "node:test";
import assert from "node:assert/strict";
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync } from "node:fs";
import { createHash } from "node:crypto";
import { originalFilms } from "../src/lib/original-films.ts";
import { services } from "../src/lib/services.ts";
import { workNotes } from "../src/lib/work-notes.ts";
import { jonkWall } from "../src/lib/jonk.ts";
import { openingEdits, openingFilms, programmeFilms, programmeMedia, sitePlacements } from "../src/lib/home-program.ts";

test("public editorial pages never duplicate a film, and placements refer to supplied work", () => {
  const known = new Set(originalFilms.map(film => film.id));
  for (const [route, ids] of Object.entries(sitePlacements)) {
    assert.equal(new Set(ids).size, ids.length, `Repeated material on ${route}`);
    for (const id of ids) assert.ok(known.has(id), `Unknown work ${id} on ${route}`);
  }
  // Three programme films and three service examples, separate from the five opening films.
  assert.deepEqual([...programmeFilms], ["pauserommet", "megamo", "ilden"]);
  assert.deepEqual(sitePlacements["/"].slice(0, 3), [...programmeFilms]);
  assert.deepEqual([...openingFilms], ["tokyo", "the-team", "fairlane", "hoang", "darlig-taper"]);
  for (const id of openingFilms) assert.ok(openingEdits[id], `${id} has no hero edit cut for the half-screen planes`);
  for (const id of openingFilms) assert.ok(known.has(id), `Unknown opening film ${id}`);
  for (const id of sitePlacements["/"]) assert.ok(!openingFilms.includes(id), `${id} repeats a hero film on the homepage`);
  assert.deepEqual(sitePlacements["/services"], services.map(service => service.examples[0]));
  assert.deepEqual(sitePlacements["/studio"], []);
  assert.deepEqual(sitePlacements["/contact"], []);
});
const publicFile = file => new URL(`../public${file}`, import.meta.url);
const sha256 = file => createHash("sha256").update(readFileSync(publicFile(file))).digest("hex");
// Display size from the MP4 track header (16.16 fixed point after the matrix).
function videoSize(file) {
  const data = readFileSync(publicFile(file));
  const box = data.indexOf("tkhd") - 4;
  assert.ok(box > 0, `No track header in ${file}`);
  const at = box + (data[box + 8] === 1 ? 96 : 84);
  return [data.readUInt32BE(at) >>> 16, data.readUInt32BE(at + 4) >>> 16];
}
// Canvas size from the WebP header, for lossy, lossless and extended files.
function posterSize(file) {
  const data = readFileSync(publicFile(file));
  const kind = data.toString("latin1", 12, 16);
  if (kind === "VP8 ") return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") return [1 + (((data[22] & 0x3f) << 8) | data[21]), 1 + (((data[24] & 0x0f) << 10) | (data[23] << 2) | ((data[22] & 0xc0) >> 6))];
  if (kind === "VP8X") return [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)];
  assert.fail(`${file} is not a WebP image`);
}
test("every programme loop and hero edit opens on its poster", () => {
  // scripts/encode-klippet.py cuts each poster from its loop's frame 0, checks it against the decoded frame
  // and records both hashes. A loop re-cut without its poster (or the reverse) no longer matches the record.
  const records = Object.values(JSON.parse(readFileSync(publicFile("/media/klippet/provenance.json"), "utf8")));
  const pairs = [];
  for (const [id, edit] of Object.entries(openingEdits)) {
    assert.ok(openingFilms.includes(id), `Hero edit for a film outside the hero: ${id}`);
    pairs.push([`${id} hero`, edit.src, edit.poster], [`${id} hero, phone`, edit.mobileSrc, edit.mobilePoster]);
  }
  for (const id of programmeFilms) {
    for (const frame of ["landscape", "portrait"]) pairs.push([`${id} ${frame}`, programmeMedia[id][frame].src, programmeMedia[id][frame].poster]);
  }
  for (const [name, src, poster] of pairs) {
    for (const file of [src, poster]) assert.ok(existsSync(publicFile(file)), `Missing media for ${name}: ${file}`);
    const record = records.find(item => item.video.path === src);
    assert.ok(record, `${name}: ${src} has no provenance record; cut it with scripts/encode-klippet.py`);
    assert.equal(record.poster.path, poster, `${name}: the poster is not the one cut from this loop`);
    assert.equal(sha256(src), record.video.sha256, `${name}: ${src} changed after its poster was cut; re-run scripts/encode-klippet.py`);
    assert.equal(sha256(poster), record.poster.sha256, `${name}: ${poster} changed without its loop; re-run scripts/encode-klippet.py`);
    assert.ok(record.frame0_difference < 6, `${name}: the poster differs from frame 0`);
    assert.deepEqual(posterSize(poster), [record.width, record.height], `${name}: poster size`);
    assert.deepEqual(videoSize(src), [record.width, record.height], `${name}: loop size`);
  }
});
// The movie box of an MP4, read from the front of the file (every video on the site is fast-start).
function movieBox(file) {
  const handle = openSync(publicFile(file), "r"); const head = Buffer.alloc(16);
  try {
    for (let at = 0; ; ) {
      assert.equal(readSync(handle, head, 0, 16, at), 16, `No movie box in ${file}`);
      const size = head.readUInt32BE(0) === 1 ? Number(head.readBigUInt64BE(8)) : head.readUInt32BE(0);
      assert.ok(size >= 8, `${file}: unreadable box at ${at}`);
      if (head.toString("latin1", 4, 8) === "moov") { const box = Buffer.alloc(size); readSync(handle, box, 0, size, at); return box; }
      at += size;
    }
  } finally { closeSync(handle); }
}
test("every video on the site is one an iPhone decodes", () => {
  // Chrome plays H.264 above an iPhone decoder's level, so only a phone shows the fault: it keeps the poster.
  // The site stays at level 4.1 or lower. A frame without a duration comes from a stream written without a frame rate.
  const videos = readdirSync(publicFile("/media"), { recursive: true }).filter(name => name.endsWith(".mp4"));
  assert.ok(videos.length > 50, "the site's videos were not found");
  for (const name of videos) {
    const file = `/media/${name.replaceAll("\\", "/")}`; const box = movieBox(file);
    const config = box.indexOf("avcC");
    assert.ok(config > 0, `${file} is not H.264`);
    assert.ok([66, 77, 100].includes(box[config + 5]), `${file}: H.264 profile ${box[config + 5]}, not Baseline, Main or High`);
    assert.ok(box[config + 7] <= 41, `${file}: H.264 level ${box[config + 7] / 10}; encode it with a frame rate and -level:v 4.0`);
    // Non-square pixels (a scale filter adjusting the aspect) stretch the picture sideways in the browser.
    const aspect = box.indexOf("pasp");
    if (aspect > 0) assert.equal(box.readUInt32BE(aspect + 4), box.readUInt32BE(aspect + 8), `${file}: pixels are not square; add setsar=1`);
    for (let at = box.indexOf("stts"); at > 0; at = box.indexOf("stts", at + 4)) {
      for (let entry = 0; entry < box.readUInt32BE(at + 8); entry++) assert.ok(box.readUInt32BE(at + 16 + entry * 8) > 0, `${file}: a frame has no duration`);
    }
  }
});
test("each service has complete content and distinct, recorded examples", () => {
  const examples = [];
  for (const service of services) {
    assert.deepEqual(sitePlacements[`/services/${service.slug}`], service.examples);
    assert.equal(service.examples.length, 2, `${service.slug}: a lead film and one more example`);
    assert.ok(service.type && service.delivery.length, `${service.slug}: type and deliveries`);
    assert.equal(service.process.length, 3, `${service.slug}: one line per process figure`);
    for (const locale of ["nb", "en"]) {
      for (const field of ["title", "short", "lead", "summary"]) assert.ok(service[field][locale].length > 3, `${service.slug}: ${field} (${locale})`);
      for (const item of [...service.delivery, ...service.process]) assert.ok(item[locale].length > 5);
    }
    examples.push(...service.examples);
  }
  assert.equal(new Set(examples).size, examples.length);
});
test("public copy carries no test disclaimers, retired addresses or Syntax taglines", () => {
  // The site is a portfolio for outreach: short copy, no notes about studies or stock, and 35mm.no is not ours.
  const retired = [/film@35mm\.no/, /Syntax-familien|Syntax family|produksjonsselskap fra Syntax|Syntax production company|\/ Syntax/, /ikke kundeprosjekter|Not client projects/i, /Midlertidig filmstudie|Temporary motion study|Lisensierte opptak|Licensed footage|Lisensiert filmstudie/i];
  const files = readdirSync(new URL("../src", import.meta.url), { recursive: true }).filter(name => /\.(tsx?|css)$/.test(name));
  assert.ok(files.length > 40, "the site's source was not found");
  for (const name of files) {
    const text = readFileSync(new URL(`../src/${name.replaceAll("\\", "/")}`, import.meta.url), "utf8");
    for (const phrase of retired) assert.ok(!phrase.test(text), `${name} still says ${phrase}`);
  }
});
test("every page names the company, and nothing tracks visitors without consent", () => {
  // ehandelsloven § 8: company name, org. number and address on every page; every page ends in the site close.
  const source = file => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  const close = source("components/directors-cut/klippet-tail.tsx");
  for (const field of ["company.name", "company.orgNumber", "company.street", 'href="/privacy"']) assert.ok(close.includes(field), `The site close lacks ${field}`);
  const privacy = source("app/privacy/page.tsx");
  for (const name of ["Vercel", "Formspree", "Cal.com", "Informasjonskapsler", "Datatilsynet"]) assert.ok(privacy.includes(name), `The privacy notice does not mention ${name}`);
  // The site has no consent banner, so it may only store what a visitor's own actions need (ekomloven § 3-15).
  // Adding analytics, pixels or a third-party script that loads on its own needs a banner and a new privacy notice.
  const trackers = /googletagmanager|google-analytics|gtag\(|fbq\(|connect\.facebook|@vercel\/analytics|@vercel\/speed-insights|hotjar|plausible|clarity\.ms|posthog|fonts\.googleapis/;
  for (const name of readdirSync(new URL("../src", import.meta.url), { recursive: true }).filter(file => /\.(tsx?|css)$/.test(file))) {
    assert.ok(!trackers.test(source(name.replaceAll("\\", "/"))), `${name} loads a tracker or third-party font`);
  }
});
// Size of a JPEG from its start-of-frame header.
function jpegSize(file) {
  const data = readFileSync(publicFile(file));
  assert.ok(data[0] === 0xff && data[1] === 0xd8, `${file} is not a JPEG`);
  for (let at = 2; at + 9 < data.length; at += 2 + data.readUInt16BE(at + 2)) {
    const marker = data[at + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [data.readUInt16BE(at + 7), data.readUInt16BE(at + 5)];
  }
  assert.fail(`${file}: no frame header`);
}
test("every film has a JPEG link preview, cut by scripts/social-images.mjs", () => {
  // next/og cannot draw the WebP posters; without these, a shared film link previews with no picture.
  for (const film of originalFilms) assert.deepEqual(jpegSize(`/media/social/${film.id}.jpg`), [1200, 630], film.id);
});
test("the JØNK wall shows each of its clips once, and every clip can play", () => {
  const ids = jonkWall.flatMap(group => group.ids);
  assert.equal(new Set(ids).size, ids.length, "A clip is on the wall twice");
  for (const id of ids) assert.ok(originalFilms.some(film => film.id === id && film.film?.src), `${id} is not a playable film`);
  for (const film of originalFilms.filter(item => item.partOf)) assert.ok(ids.includes(film.id), `${film.id} is unlisted but missing from the wall`);
  assert.equal(originalFilms.find(film => film.id === "jonk").duration, `${ids.length} × 9:16`, "The archive card's count is stale");
});
test("every work page has a distinct description in both languages", () => {
  for (const locale of ["nb", "en"]) {
    const descriptions = originalFilms.map(film => workNotes[film.id]?.[locale]);
    assert.ok(descriptions.every(text => typeof text === "string" && text.length > 45));
    assert.equal(new Set(descriptions).size, originalFilms.length);
  }
});
test("the service figures play media cut and recorded by scripts/encode-process-media.py", () => {
  // Each video's poster is its frame 0; the cut lists drive the editors' timelines, so they must match the videos.
  const record = JSON.parse(readFileSync(publicFile("/media/process/provenance.json"), "utf8"));
  for (const item of [record.film.scene, record.film.take, record.kampanje.master, record.kampanje.keyvisual, record.sosialt.reel]) {
    for (const file of [item.video, item.poster]) {
      assert.ok(existsSync(publicFile(file.path)), `Missing ${file.path}`);
      assert.equal(sha256(file.path), file.sha256, `${file.path} changed; re-run scripts/encode-process-media.py`);
    }
    assert.ok(item.frame0_difference < 6, `${item.video.path}: the poster differs from frame 0`);
    assert.deepEqual(posterSize(item.poster.path), [item.width, item.height], `${item.poster.path}: poster size`);
    assert.deepEqual(videoSize(item.video.path), [item.width, item.height], `${item.video.path}: video size`);
  }
  for (const [cuts, item] of [[record.film.cuts, record.film.scene], [record.sosialt.cuts, record.sosialt.reel]]) {
    assert.equal(cuts[0], 0);
    assert.ok(Math.abs(cuts.at(-1) - item.duration) < .1, `${item.video.path}: the last cut is not the end of the video`);
    for (let index = 1; index < cuts.length; index++) assert.ok(cuts[index] > cuts[index - 1], `${item.video.path}: cuts out of order`);
  }
  for (const file of [...record.film.boards, record.film.clips, record.sosialt.clips, record.sosialt.posts, ...record.kampanje.versions, record.kampanje.still]) {
    assert.equal(sha256(file.path), file.sha256, `${file.path} changed; re-run scripts/encode-process-media.py`);
  }
});

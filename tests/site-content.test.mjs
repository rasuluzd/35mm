import test from "node:test";
import assert from "node:assert/strict";
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { originalFilms } from "../src/lib/original-films.ts";
import { services } from "../src/lib/services.ts";
import { workNotes } from "../src/lib/work-notes.ts";
import { jonkWall } from "../src/lib/jonk.ts";
import { guangzhouRows, guangzhouRuntime, guangzhouShots } from "../src/lib/guangzhou.ts";
import { cgiClips, cgiStudies, ownStudies } from "../src/lib/cgi.ts";
import { movedWork, workId, workPath } from "../src/lib/work-paths.ts";
import { openingFilm, programmeFilms, programmeMedia, sitePlacements, splitFilms, splitMedia } from "../src/lib/home-program.ts";
import { ads, elsewhere, filmGroups, idents, reels, workOrder } from "../src/lib/work-groups.ts";

test("public editorial pages never duplicate a film, and placements refer to supplied work", () => {
  const known = new Set(originalFilms.map(film => film.id));
  for (const [route, ids] of Object.entries(sitePlacements)) {
    assert.equal(new Set(ids).size, ids.length, `Repeated material on ${route}`);
    for (const id of ids) assert.ok(known.has(id), `Unknown work ${id} on ${route}`);
  }
  assert.deepEqual([...programmeFilms], ["megamo", "onitsuka-tiger", "ilden"]);
  assert.equal(openingFilm, "onitsuka-tiger", "The shoe is the one that is up first");
  assert.deepEqual(sitePlacements["/"].slice(0, 3), [...programmeFilms]);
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
test("every programme loop opens on its poster", () => {
  // scripts/encode-klippet.py cuts each poster from its loop's frame 0, checks it against the decoded frame
  // and records both hashes. A loop re-cut without its poster (or the reverse) no longer matches the record.
  const records = Object.values(JSON.parse(readFileSync(publicFile("/media/klippet/provenance.json"), "utf8")));
  const pairs = Object.entries(programmeMedia).flatMap(([id, edit]) => [[id, edit.src, edit.poster], [`${id}, phone`, edit.mobileSrc, edit.mobilePoster]]);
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
test("the split screen's stills and loops are the ones cut by scripts/encode-work-split.py", () => {
  // The screen stands on a chosen still and plays the loop under the pointer, so a still is a frame from inside its loop.
  const records = JSON.parse(readFileSync(publicFile("/media/klippet/provenance.json"), "utf8"));
  for (const id of splitFilms) {
    for (const [name, src, poster] of [[`split-${id}`, splitMedia[id].src, splitMedia[id].poster], [`split-${id}-mobile`, splitMedia[id].mobileSrc, splitMedia[id].mobilePoster]]) {
      const record = records[name];
      assert.deepEqual([record.video.path, record.poster.path], [src, poster], `${name}: paths`);
      for (const file of [record.video, record.poster]) assert.equal(sha256(file.path), file.sha256, `${file.path} changed; re-run scripts/encode-work-split.py`);
      assert.deepEqual(videoSize(src), [record.width, record.height], `${name}: loop size`);
      assert.deepEqual(posterSize(poster), [record.poster.width, record.poster.height], `${name}: still size`);
      assert.ok(record.frames.some(([first, end]) => record.poster.frame >= first && record.poster.frame < end), `${name}: the still is not in the loop`);
    }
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
// How many frames an MP4 holds, from its video track's time table.
function videoFrames(file) {
  const box = movieBox(file); let frames = 0;
  for (let at = box.indexOf("stts"), entry = 0; entry < box.readUInt32BE(at + 8); entry++) frames += box.readUInt32BE(at + 12 + entry * 8);
  return frames;
}
test("the service cards and the service pages play the loops cut for them", () => {
  // scripts/encode-service-cards.py and scripts/encode-services-stage.py cut by frame number, so no loop opens or closes on
  // a sliver of the next scene, and record each loop with its poster, the loop's frame 0.
  const records = JSON.parse(readFileSync(publicFile("/media/klippet/provenance.json"), "utf8"));
  const page = file => readFileSync(new URL(`../src/components/directors-cut/${file}`, import.meta.url), "utf8");
  const cards = [...page("services-mixer.tsx").matchAll(/cut\("([a-z-]+)"/g)].map(match => match[1]);
  const stage = ["film", "kampanje", "sosialt", "3d"].map(name => `services-${name}`);
  assert.deepEqual(cards, ["gatelys-card", "villain-card", "nocco-card", "the-team-campaign"]);
  // The film page follows one scene frame by frame beside its script, and the social page's feed stops on three reels.
  const film = page("service-film.tsx"); const scene = film.match(/klippet\/([a-z-]+)"/)[1];
  const feed = [...page("service-social.tsx").matchAll(/reel\("[a-z0-9-]+", "([a-z0-9-]+)"/g)].map(match => match[1]);
  assert.deepEqual([scene, ...feed], ["savastan-scene", "wingman-feed", "10kr-feed", "burgerbygg-feed"]);
  const reached = [...film.matchAll(/from: (\d+)/g)].map(match => Number(match[1])); const frames = Number(film.match(/FRAMES = (\d+)/)[1]);
  assert.equal(frames, videoFrames(records[scene].video.path), "the film page's scene length");
  assert.ok(reached[0] === 0 && [...reached, frames].every((from, index, all) => !index || from > all[index - 1]), "the script's lines come in the scene's order");
  // The services page is calm: a loop there takes one unbroken run of frames from each film it shows, so it never cuts.
  // Run slower each frame lasts longer, a soft start and stop take twice their frames' time, and run back again every frame but the two ends comes twice.
  for (const name of stage) {
    const { cuts, slow = 1, soft = 0, back = false, video } = records[name]; const lengths = new Set();
    for (const source of new Set(cuts.map(cut => cut.source))) {
      const run = cuts.filter(cut => cut.source === source).map(cut => cut.frames).sort((a, b) => a[0] - b[0]);
      assert.ok(run.every(([first], index) => !index || first === run[index - 1][1]), `${name}: a cut in ${source}`);
      const taken = slow * (run.at(-1)[1] - run[0][0] - 1 + 2 * soft) + 1; lengths.add(back ? 2 * taken - 2 : taken);
    }
    assert.deepEqual([...lengths], [videoFrames(video.path)], `${name}: frames`);
  }
  for (const name of [...cards, ...stage, scene, ...feed].flatMap(item => [item, `${item}-mobile`])) {
    const record = records[name];
    assert.deepEqual([record.video.path, record.poster.path], [`/media/klippet/${name}.mp4`, `/media/klippet/${name}.webp`], `${name}: paths`);
    for (const file of [record.video, record.poster]) assert.equal(sha256(file.path), file.sha256, `${file.path} changed; re-run the script that cuts it`);
    assert.ok(record.frame0_difference < 6, `${name}: the poster differs from ${record.still ? "its frame" : "frame 0"}`);
    assert.deepEqual(videoSize(record.video.path), [record.width, record.height], `${name}: loop size`);
    assert.deepEqual(posterSize(record.poster.path), [record.width, record.height], `${name}: poster size`);
    if (record.frames) assert.equal(videoFrames(record.video.path), record.frames.reduce((sum, [first, end]) => sum + end - first, 0), `${name}: frames`);
  }
});
test("every film's previews are the ones recorded, and hold only the frames chosen for them", () => {
  const { deliveries } = JSON.parse(readFileSync(publicFile("/media/films/provenance.json"), "utf8"));
  assert.deepEqual(originalFilms.filter(film => !deliveries[film.id]).map(film => film.id), ["guangzhou"], "The Guangzhou montage has its own record; every other film is recorded here");
  for (const film of originalFilms.filter(item => deliveries[item.id])) {
    const { artifacts, preview } = deliveries[film.id];
    // One passage is written [first, end], several as a list of them. Previews cut before 24 December 2026 are recorded in seconds.
    const frames = preview?.frames && (typeof preview.frames[0] === "number" ? [preview.frames] : preview.frames).reduce((sum, [first, end]) => sum + end - first, 0);
    for (const [name, record] of Object.entries(artifacts)) {
      // A finished film is too large to hash on every run; its size gives away a swap.
      if (name.includes("-full")) assert.equal(statSync(publicFile(`/media/films/${name}`)).size, record.bytes, `${name} changed; record it again`);
      else assert.equal(sha256(`/media/films/${name}`), record.sha256, `${name} changed; re-run scripts/encode-films.py or scripts/encode-clean-edges.py`);
      if (frames && name.endsWith(".mp4") && !name.includes("-full")) assert.equal(videoFrames(`/media/films/${name}`), frames, `${name}: frames`);
    }
  }
});
test("Pauserommet plays with its text, and its previews stay without", () => {
  // Seen without sound the film reads best clean; opened, it runs with its titles.
  const { media, film } = originalFilms.find(item => item.id === "pauserommet");
  assert.equal(media.src, "/media/films/pauserommet.mp4");
  assert.equal(film.src, "/media/films/pauserommet-text-full.mp4");
  assert.equal(videoFrames(film.src), videoFrames("/media/films/pauserommet-full.mp4"), "The two versions run frame for frame");
});
test("the work page holds every film, reel and 3D study once, each on its own still", () => {
  const films = workOrder.filter(id => id !== "jonk"); const shown = [...films, ...reels];
  const studies = ownStudies.map(study => study.id);
  assert.equal(new Set([...shown, ...studies]).size, shown.length + studies.length, "A work is on the page twice");
  assert.deepEqual([...shown, ...elsewhere].sort(), originalFilms.filter(film => film.id !== "jonk").map(film => film.id).sort(), "Give every work a place in src/lib/work-groups.ts");
  const otherPlaces = [...sitePlacements["/"], ...jonkWall.flatMap(group => group.ids)];
  // In the Matrix has only its own page: the owner put Nocco in its place on the homepage.
  for (const id of elsewhere.filter(id => id !== "in-the-matrix")) assert.ok(otherPlaces.includes(id), `${id} is not on the work page, so it needs a place on the homepage or JØNK's page`);
  assert.equal(reels.length % 2, 0, "The phone shows the reels in two rows: an odd one leaves a hole");
  for (const { id, rows } of filmGroups) for (const row of rows) assert.ok(row.length >= 3 && row.length <= 5, `${id}: a row holds three to five films`);
  const stills = JSON.parse(readFileSync(publicFile("/media/work/provenance.json"), "utf8"));
  assert.deepEqual(Object.keys(stills).sort(), [...shown, ...studies].sort(), "Cut the stills with scripts/encode-work-stills.py");
  for (const { wide, mobile } of Object.values(stills)) for (const still of [wide, mobile]) assert.equal(sha256(`/media/work/${still.file}`), still.sha256, `${still.file} changed; re-run scripts/encode-work-stills.py`);
  // Savastan has the large place and plays the barber there, the film's first scene: its frames 0 to 142 and nothing from the
  // street after them. The loop opens on the still.
  const { frame, loop: barber } = stills.savastan; const barberFile = `/media/work/${barber.file}`;
  assert.equal(filmGroups[0].lead, "savastan");
  assert.equal(sha256(barberFile), barber.sha256, `${barber.file} changed; re-run scripts/encode-work-stills.py`);
  assert.deepEqual([videoFrames(barberFile), barber.frames, barber.passages[0][0], ...videoSize(barberFile)], [143, 143, frame, 960, 720]);
  assert.deepEqual(barber.passages.map(([first, end]) => end - first).reduce((sum, length) => sum + length, 0), Math.max(...barber.passages.flat()), "The whole scene, once");
  assert.ok(readFileSync(new URL("../src/components/directors-cut/work-wall.tsx", import.meta.url), "utf8").includes(`savastan: "${barberFile}"`), "The work page plays another loop");
  // A 3D study is a loop of its own: two 4:5 halves in one picture, both as long as the loop. The forest is one film and stands whole.
  for (const id of studies) {
    const { loop, halves, wide } = stills[id]; const file = `/media/work/${loop.file}`;
    assert.equal(sha256(file), loop.sha256, `${loop.file} changed; re-run scripts/encode-work-stills.py`);
    assert.equal(videoFrames(file), loop.frames, `${loop.file}: frames`);
    for (const half of halves) assert.equal(half.frames.reduce((sum, [first, end]) => sum + Math.abs(end - first), 0), loop.frames, `${id}: ${half.source}`);
    assert.equal(halves.length, id === "forest" ? 1 : 2, `${id}: halves`);
    assert.deepEqual([videoSize(file), posterSize(`/media/work/${wide.file}`)], id === "forest" ? [[1280, 540], [1600, 675]] : [[1152, 720], [1440, 900]], `${id}: two 4:5 halves side by side, or the whole film`);
  }
});
test("each service has complete content, and no film stands on two service pages", () => {
  const known = new Set(originalFilms.map(film => film.id)); const examples = [];
  for (const service of services) {
    assert.deepEqual(sitePlacements[`/services/${service.slug}`], service.examples);
    assert.ok(service.examples.length >= 2, `${service.slug}: a lead film and more examples`);
    for (const id of service.examples) assert.ok(known.has(id), `${service.slug}: unknown film ${id}`);
    assert.ok(service.type, `${service.slug}: the type its enquiries are filed under`);
    for (const locale of ["nb", "en"]) {
      for (const field of ["title", "short", "lead", "summary"]) assert.ok(service[field][locale].length > 3, `${service.slug}: ${field} (${locale})`);
    }
    examples.push(...service.examples);
  }
  assert.equal(new Set(examples).size, examples.length);
});
test("the 3D page's films are what assets/cgi-cases/package.py cut", () => {
  const { files } = JSON.parse(readFileSync(publicFile("/media/cgi-cases/manifest.json"), "utf8"));
  // Everything is 4:5 but the shoe, which is wide on phones too, the vignette, which is wide and 10:9 there, the perfume and the can, which are upright, Lalux, which is whole in 4:3 except on phones, and the two whole films of the forest: scope, and the upright one, which phones get where others get scope.
  const shapes = { "forest-wide": [1920, 810], "forest-wide-720": [1280, 540], "forest-made": [1920, 810], "forest-made-720": [720, 1280], "forest-reel": [1080, 1920], "forest-reel-720": [720, 1280], shoe: [1920, 1080], "shoe-720": [1280, 720], libre: [1080, 1920], "libre-720": [720, 1280], nocco: [1080, 1920], "nocco-720": [720, 1280], eksentrisk: [1920, 1080], "eksentrisk-720": [900, 810], lalux: [1440, 1080] };
  for (const id of [...cgiStudies.map(study => study.id), ...cgiClips]) {
    for (const [suffix, upright] of [["", [1080, 1350]], ["-720", [720, 900]]]) {
      const name = `${id}${suffix}`; const size = shapes[name] ?? upright;
      for (const kind of ["mp4", "webp"]) assert.equal(sha256(`/media/cgi-cases/${name}.${kind}`), files[`${name}.${kind}`]?.sha256, `${name}.${kind} is not the one assets/cgi-cases/package.py recorded`);
      assert.deepEqual(videoSize(`/media/cgi-cases/${name}.mp4`), size, `${name}: size`);
      assert.deepEqual(posterSize(`/media/cgi-cases/${name}.webp`), size, `${name}: poster`);
    }
  }
  // The grey model fades in over the film and out again, so the film is no longer for it.
  const length = name => videoFrames(`/media/cgi-cases/${name}.mp4`);
  assert.deepEqual([length("forest-made"), length("forest-made-720")], [length("forest-wide"), length("forest-reel")]);
  // The shoe goes round from its logo to its first picture: the stray pictures after the logo stay out.
  assert.deepEqual([length("shoe"), length("shoe-720")], [348, 348]);
  // The ads for the perfume and the can are the owner's edits, whole, and so is the vignette. The perfume's black end is only in the player.
  assert.deepEqual([length("eksentrisk"), length("eksentrisk-720")], [408, 408]);
  assert.deepEqual([length("libre"), length("libre-720")], [599, 599]);
  assert.deepEqual([length("nocco"), length("nocco-720")], [419, 419]);
});
test("the 3D films open whole in the player, from the 3D page and the work page", () => {
  const page = readFileSync(new URL("../src/components/directors-cut/cgi-page.tsx", import.meta.url), "utf8");
  for (const [id, frames, size] of [["nocco", 419, [1080, 1920]], ["libre", 677, [1080, 1920]], ["onitsuka-tiger", 348, [1920, 1080]], ["eksentrisk", 408, [1920, 1080]]]) {
    const film = originalFilms.find(item => item.id === id); const full = `/media/films/${id}-full.mp4`;
    assert.deepEqual([videoFrames(full), videoSize(full)], [frames, size], `${id}: the whole film`);
    // Sound in the file, unless the registry says there is none: the page's label and the player both promise it.
    assert.equal(readFileSync(publicFile(full)).includes("mp4a"), !film.silent, `${id}: sound`);
    assert.ok(page.includes(`<Watch id="${id}">`), `${id} can't be opened from the 3D page`);
    assert.ok([...ads, ...idents].includes(id) && workOrder.includes(id), `${id} is not on the work page`);
  }
});
test("the menu's three films are what scripts/encode-menu-films.py cut", () => {
  const films = JSON.parse(readFileSync(publicFile("/media/menu/manifest.json"), "utf8"));
  assert.deepEqual(Object.keys(films), ["lalux-ring", "forest-set", "libre-bottle"]);
  assert.deepEqual(readdirSync(publicFile("/media/menu")).sort(), ["manifest.json", ...Object.values(films).flatMap(film => Object.keys(film.files))].sort(), "A file in the menu's folder that nothing uses");
  for (const [name, { passages, files }] of Object.entries(films)) {
    for (const [file, { sha256: recorded }] of Object.entries(files)) assert.equal(sha256(`/media/menu/${file}`), recorded, `${file} changed; re-run scripts/encode-menu-films.py`);
    const frames = passages.reduce((sum, { frames: [first, end] }) => sum + end - first, 0);
    for (const [suffix, size] of [["", [1280, 432]], ["-mobile", [720, 384]]]) {
      assert.equal(videoFrames(`/media/menu/${name}${suffix}.mp4`), frames, `${name}${suffix}: frames`);
      assert.deepEqual([videoSize(`/media/menu/${name}${suffix}.mp4`), posterSize(`/media/menu/${name}${suffix}.webp`)], [size, size], `${name}${suffix}: size`);
    }
  }
});
test("a work that took its project's name answers on both addresses", () => {
  assert.equal(workPath("pakken"), "/work/everybody-wants-a-pair");
  assert.equal(workId("everybody-wants-a-pair"), "pakken");
  assert.equal(workId("jonk"), "jonk");
  assert.deepEqual(movedWork, [["/work/pakken", "/work/everybody-wants-a-pair"]]);
  for (const [, to] of movedWork) assert.ok(originalFilms.some(film => film.id === workId(to.slice(6))), `${to} leads nowhere`);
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
  // The last lines are those of syntaxstudio.no: Nyfane's credit, the company, the privacy notice.
  assert.ok(close.includes('href="https://nyfane.no" target="_blank" rel="noreferrer"') && close.includes('"Designed and developed by", "Designet og utviklet av"'), "The site close lacks the credit to Nyfane");
  assert.match(readFileSync(publicFile("/brand/nyfane.svg"), "utf8"), /^<svg [^>]*viewBox="0 0 1000 333\.61"/);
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
  // Each chapter is one row laid out five wide, so every phone on the page is one size.
  for (const group of jonkWall) assert.ok(group.ids.length <= 5, `${group.title.en} no longer fits one row`);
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
test("the PUMA page's loops are the ones cut and recorded by scripts/encode-films.py", () => {
  // /work/pakken plays two passages of the film beside the film itself (pair-campaign.tsx); each poster is its loop's frame 0.
  const { deliveries } = JSON.parse(readFileSync(publicFile("/media/films/provenance.json"), "utf8"));
  const page = readFileSync(new URL("../src/components/directors-cut/pair-campaign.tsx", import.meta.url), "utf8");
  for (const id of ["pakken-jakten", "pakken-paret"]) {
    assert.ok(page.includes(`"${id}"`), `${id} is no longer on the page`);
    for (const [name, record] of Object.entries(deliveries[id].artifacts)) assert.equal(sha256(`/media/films/${name}`), record.sha256, `${name} changed; re-run scripts/encode-films.py`);
    for (const suffix of ["", "-mobile"]) assert.deepEqual(posterSize(`/media/films/${id}${suffix}.webp`), videoSize(`/media/films/${id}${suffix}.mp4`), `${id}${suffix}: poster size`);
  }
});
test("the Guangzhou sheet shows every supplied shot, as cut and recorded by scripts/encode-guangzhou.py", () => {
  // /work/guangzhou (guangzhou-sheet.tsx) plays public/media/guangzhou/01 … 17; each poster is its video's frame 0. The strip
  // and the playheads are drawn from the lengths in src/lib/guangzhou.ts, so those must be the encoded lengths.
  const record = JSON.parse(readFileSync(publicFile("/media/guangzhou/provenance.json"), "utf8"));
  assert.equal(guangzhouShots.length, Object.keys(record.shots).length, "A supplied shot is missing from the sheet");
  guangzhouShots.forEach((shot, index) => {
    const n = String(index + 1).padStart(2, "0");
    assert.equal(shot.seconds, record.shots[n].seconds, `shot ${n}: length`);
    for (const [name, file] of Object.entries(record.shots[n].artifacts)) assert.equal(sha256(`/media/guangzhou/${name}`), file.sha256, `${name} changed; re-run scripts/encode-guangzhou.py`);
    for (const suffix of ["", "-mobile"]) assert.deepEqual(posterSize(`/media/guangzhou/${n}${suffix}.webp`), videoSize(`/media/guangzhou/${n}${suffix}.mp4`), `shot ${n}${suffix}: poster size`);
    assert.ok(shot.wide[0] >= 1 && shot.wide[0] + shot.wide[1] <= 13 && shot.phone[0] >= 1 && shot.phone[0] + shot.phone[1] <= 7, `shot ${n} runs off the grid`);
  });
  // A row's frames play together, so on both layouts every shot must sit in exactly one row, in order.
  for (const layout of ["wide", "phone"]) assert.deepEqual(guangzhouRows(layout).flat(), guangzhouShots.map((_, index) => index), `${layout}: rows`);
  assert.deepEqual(guangzhouRows("wide").map(row => row.length), [2, 2, 2, 1, 1, 1, 1, 2, 2, 2, 1], "The wide layout's rows changed; check the page");
  assert.equal(sha256("/media/guangzhou/strip.webp"), record.strip["strip.webp"].sha256, "strip.webp changed; re-run scripts/encode-guangzhou.py");
  assert.equal(originalFilms.find(film => film.id === "guangzhou").duration, guangzhouRuntime, "The archive card's length is stale");
});

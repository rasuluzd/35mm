import { writeFile } from "node:fs/promises";
import { originalFilms } from "../src/lib/original-films.ts";
import { sitePlacements } from "../src/lib/home-program.ts";

const origin = process.env.AUDIT_ORIGIN || "http://127.0.0.1:3000";
const routes = [...Object.keys(sitePlacements), ...["idea", "brief", "footage", "unknown"].map(start => `/contact?start=${start}`), "/work", "/work?view=index", "/work?q=OVERHAND", "/work?q=nomatchingwork35mm", "/work?category=reklame", "/work?format=Portrait", ...originalFilms.map(film => `/work/${film.id}`), "/capabilities", "/capabilities?service=film", "/capabilities?service=campaign", "/services/missing-service", "/work/missing-work"];
const knownFilms = new Set(originalFilms.map(film => film.id));
const notFoundRoutes = new Set(["/services/missing-service", "/work/missing-work"]);
const aliases = { "/capabilities": "/services", "/capabilities?service=film": "/services/film", "/capabilities?service=campaign": "/services/kampanje" };
const expectedSearchResults = { "/work?q=OVERHAND": ["megamo"], "/work?q=nomatchingwork35mm": [], "/work?category=reklame": originalFilms.filter(film => !film.partOf && ["Campaign", "Commercial", "Fashion"].includes(film.archiveCategory)).map(film => film.id), "/work?format=Portrait": ["jonk", "texyy"] };
const report = [];
for (let i = 0; i < routes.length; i += 3) {
  await Promise.all(routes.slice(i, i + 3).map(async route => {
    const response = await fetch(origin + route);
    const html = await response.text();
    const films = [...html.matchAll(/data-film-id="([^"]+)"/g)].map(match => match[1]);
    const works = [...html.matchAll(/data-work-id="([^"]+)"/g)].map(match => match[1]);
    const errors = [];
    const destination = new URL(response.url).pathname;
    if (response.status !== (notFoundRoutes.has(route) ? 404 : 200)) errors.push(`HTTP ${response.status}`);
    if (new Set(films).size !== films.length) errors.push("Repeated film placement");
    if (new Set(works).size !== works.length) errors.push("Repeated archive placement");
    if (sitePlacements[route] && JSON.stringify(films) !== JSON.stringify(sitePlacements[route])) errors.push("Rendered placements differ from content register");
    if (route.startsWith("/work/") && !notFoundRoutes.has(route) && JSON.stringify(films) !== JSON.stringify([route.split("/").pop()])) errors.push("Missing principal film");
    for (const id of [...films, ...works]) if (!knownFilms.has(id)) errors.push(`Unknown or unapproved work: ${id}`);
    if (Object.hasOwn(expectedSearchResults, route) && JSON.stringify(works) !== JSON.stringify(expectedSearchResults[route])) errors.push("Archive filter produced unexpected work");
    if (destination === "/work" && works.length > 60) errors.push("Archive page exceeds bounded result size");
    if (destination === "/work") {
      const archive = html.match(/<section\b[^>]*\bid="archive"[^>]*>[\s\S]*?<\/section>/)?.[0];
      if (!archive) errors.push("Missing archive result section");
      if (archive && /<video(?:\s|>)/.test(archive)) errors.push("Archive results render videos instead of stills");
      // The shared closed dialog has one source-less, preload=none video; it is inert.
      const sourcedVideos = [...html.matchAll(/<video\b([^>]*)>/g)].filter(match => /\bsrc=/.test(match[1]));
      if (sourcedVideos.length) errors.push("Archive loads a video before deliberate playback");
    }
    if (aliases[route] && destination !== aliases[route]) errors.push("Legacy service alias resolves to the wrong route");
    if (/Kom nærmere|KOM NÆRMERE/.test(html)) errors.push("Retired copy still rendered");
    const start = new URL(route, origin).searchParams.get("start");
    if (["idea", "brief", "footage"].includes(start) && !html.includes(`<option value="${start}" selected=""`)) errors.push("Starting point was not carried into the contact form");
    if (route === "/contact?start=unknown" && !/<option value="" selected=""/.test(html)) errors.push("Invalid starting point was not safely ignored");
    const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
    if (!notFoundRoutes.has(route) && !title) errors.push("Missing page title");
    report.push({ route, status: response.status, destination, title, films, works, errors });
  }));
}
const archived = new Set(report.filter(row => row.route === "/work").flatMap(row => row.works));
const missing = originalFilms.filter(film => !archived.has(film.id)).map(film => film.id);
const result = { checked: new Date().toISOString(), origin, routes: report.sort((a,b) => a.route.localeCompare(b.route)), archiveMissing: missing };
await writeFile("docs/SITE-ROUTE-AUDIT.json", JSON.stringify(result, null, 2));
const failed = report.filter(row => row.errors.length);
console.log(JSON.stringify({ routes: report.length, failures: failed, archiveWorks: archived.size, missing }, null, 2));
if (failed.length || missing.length) process.exitCode = 1;

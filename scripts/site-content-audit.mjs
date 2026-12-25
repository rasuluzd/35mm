import { originalFilms } from "../src/lib/original-films.ts";
import { sitePlacements } from "../src/lib/home-program.ts";
import { ownStudies } from "../src/lib/cgi.ts";
import { elsewhere } from "../src/lib/work-groups.ts";
import { workId, workPath } from "../src/lib/work-paths.ts";

// Asks a running site (AUDIT_ORIGIN) for every route in both languages and checks what the server sends.
const origin = process.env.AUDIT_ORIGIN || "http://127.0.0.1:3000";
const needs = ["Film production", "Ongoing content", "Campaign delivery", "3D modelling", "Something else"];
const routes = [...Object.keys(sitePlacements), ...[...needs, "unknown"].map(type => `/contact?type=${encodeURIComponent(type)}`), "/contact?ref=ilden", "/privacy", "/work", "/work?page=2", ...originalFilms.map(film => workPath(film.id)), "/capabilities", "/capabilities?service=film", "/capabilities?service=campaign", "/studio", "/services/missing-service", "/work/missing-work"];
const films = new Map(originalFilms.map(film => [film.id, film]));
const clipsOn = wall => originalFilms.filter(film => film.partOf === wall).map(film => film.id);
// The work page shows every film and reel but those kept `elsewhere`, and the studio's own 3D studies, once. A wall whose clips stand there themselves is a link, not a work.
const allWork = [...originalFilms.filter(film => !clipsOn(film.id).length && !elsewhere.includes(film.id)).map(film => film.id), ...ownStudies.map(study => study.id)].sort();
// A page links to the works in its register, to the clips of a wall in it, or to the wall its clips stand on.
const inRegister = (route, id) => [id, films.get(id)?.partOf, ...clipsOn(id)].some(work => sitePlacements[route].includes(work));
const notFoundRoutes = new Set(["/services/missing-service", "/work/missing-work"]);
const aliases = { "/capabilities": "/services", "/capabilities?service=film": "/services/film", "/capabilities?service=campaign": "/services/kampanje", "/studio": "/" };
// Left out on the owner's word: kinds of film are "Kortfilm" and "Reklame", nothing counts its views, and Iskaldt and the studio page are gone.
const leftOut = /Kom nærmere|musikk|\bmusic\b|visninger|avspillinger|\bviews\b|Iskaldt|Folka bak 35MM|people behind 35MM|href="\/studio"/i;

async function check(route, locale) {
  const response = await fetch(origin + route, { headers: { cookie: `35mm-language=${locale}` } });
  const html = await response.text();
  const destination = new URL(response.url).pathname;
  const placed = [...html.matchAll(/data-film-id="([^"]+)"/g)].map(match => match[1]);
  const works = [...html.matchAll(/data-work-id="([^"]+)"/g)].map(match => match[1]);
  const links = [...new Set([...html.matchAll(/href="\/work\/([^"/?#]+)"/g)].map(match => workId(match[1])))];
  const errors = [];
  if (response.status !== (notFoundRoutes.has(route) ? 404 : 200)) errors.push(`HTTP ${response.status}`);
  if (!notFoundRoutes.has(route) && !new RegExp(`<html\\b[^>]*\\slang="${locale}"`).test(html)) errors.push(`Not served in ${locale}`);
  if (new Set(placed).size !== placed.length) errors.push("Repeated film placement");
  if (new Set(works).size !== works.length) errors.push("Repeated work placement");
  for (const id of new Set([...placed, ...links])) {
    if (!films.has(id)) errors.push(`Unknown or unapproved film: ${id}`);
    else if (sitePlacements[route] && !inRegister(route, id)) errors.push(`Not in the content register: ${id}`);
  }
  if (route.startsWith("/work/") && !notFoundRoutes.has(route)) {
    const id = workId(route.split("/").pop());
    if (clipsOn(id).some(clip => !links.includes(clip))) errors.push("The wall is missing a clip");
    if (!films.get(id).wall && !placed.includes(id) && !links.includes(id)) errors.push("Missing principal film");
  }
  if (destination === "/work") {
    if (JSON.stringify([...works].sort()) !== JSON.stringify(allWork)) errors.push("The work page doesn't show all the work once");
    // Every <video> waits without a source until its film is pointed at.
    if ([...html.matchAll(/<video\b([^>]*)>/g)].some(match => /\bsrc=/.test(match[1]))) errors.push("The work page loads a video before it is asked for");
  }
  if (aliases[route] && destination !== aliases[route]) errors.push("An old address resolves to the wrong route");
  const retired = html.match(leftOut)?.[0];
  if (retired) errors.push(`Retired copy still rendered: ${retired}`);
  const query = new URL(route, origin).searchParams;
  if (query.has("type")) {
    const chosen = [...html.matchAll(/<input type="radio"[^>]*>/g)].filter(match => /\bchecked=/.test(match[0])).map(match => match[0].match(/value="([^"]+)"/)[1]);
    if (JSON.stringify(chosen) !== JSON.stringify(needs.filter(need => need === query.get("type")))) errors.push("The contact form doesn't start on the type in the link");
  }
  if (query.has("ref") && !/<textarea[^>]*>[^<]*Ilden puster liv/.test(html)) errors.push("The contact form doesn't name the film in the link");
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  if (!notFoundRoutes.has(route) && !title) errors.push("Missing page title");
  return { route, locale, errors };
}

const pages = routes.flatMap(route => ["nb", "en"].map(locale => [route, locale]));
const report = [];
for (let i = 0; i < pages.length; i += 6) report.push(...await Promise.all(pages.slice(i, i + 6).map(page => check(...page))));
const failed = report.filter(row => row.errors.length);
console.log(JSON.stringify({ routes: routes.length, pages: report.length, works: allWork.length, failures: failed }, null, 2));
if (failed.length) process.exitCode = 1;

import { writeFile } from "node:fs/promises";
import { originalFilms } from "../src/lib/original-films.ts";
import { sitePlacements } from "../src/lib/home-program.ts";

const origin = process.env.AUDIT_ORIGIN || "http://127.0.0.1:3000";
const routes = [...Object.keys(sitePlacements), "/work", "/work?page=2", "/work?view=index", "/work?q=OVERHAND", "/work?q=nomatchingwork35mm", ...originalFilms.map(film => `/work/${film.id}`), "/capabilities", "/capabilities?service=campaign", "/services/missing-service", "/utforsk/innhold"];
const report = [];
for (let i = 0; i < routes.length; i += 3) {
  await Promise.all(routes.slice(i, i + 3).map(async route => {
    const response = await fetch(origin + route);
    const html = await response.text();
    const films = [...html.matchAll(/data-film-id="([^"]+)"/g)].map(match => match[1]);
    const works = [...html.matchAll(/data-work-id="([^"]+)"/g)].map(match => match[1]);
    const errors = [];
    if (response.status !== (route === "/services/missing-service" ? 404 : 200)) errors.push(`HTTP ${response.status}`);
    if (new Set(films).size !== films.length) errors.push("Repeated film placement");
    if (new Set(works).size !== works.length) errors.push("Repeated archive placement");
    if (sitePlacements[route] && JSON.stringify(films) !== JSON.stringify(sitePlacements[route])) errors.push("Rendered placements differ from content register");
    if (route.startsWith("/work/") && JSON.stringify(films) !== JSON.stringify([route.split("/").pop()])) errors.push("Missing principal film");
    if (/Kom nærmere|KOM NÆRMERE/.test(html)) errors.push("Retired copy still rendered");
    const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
    report.push({ route, status: response.status, destination: new URL(response.url).pathname, title, films, works, errors });
  }));
}
const archived = new Set(report.filter(row => ["/work", "/work?page=2"].includes(row.route)).flatMap(row => row.works));
const missing = originalFilms.filter(film => !archived.has(film.id)).map(film => film.id);
const result = { checked: new Date().toISOString(), origin, routes: report.sort((a,b) => a.route.localeCompare(b.route)), archiveMissing: missing };
await writeFile("docs/SITE-ROUTE-AUDIT.json", JSON.stringify(result, null, 2));
const failed = report.filter(row => row.errors.length);
console.log(JSON.stringify({ routes: report.length, failures: failed, archiveWorks: archived.size, missing }, null, 2));
if (failed.length || missing.length) process.exitCode = 1;

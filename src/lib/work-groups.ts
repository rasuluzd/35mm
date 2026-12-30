import type { Copy } from "./services";

// /work: all the work on one page, each kind standing together. Client work first, then what is made in 3D, then the studio's own films.
// Every film, every reel, every film made in 3D and every 3D study is here exactly once (the tests check it), so a new work gets a place in one
// of these lists and a still in scripts/encode-work-stills.py. The only ones left out stand in `elsewhere`.
//
// `lead` stands large beside `rows`, and `last` is a row of its own under them; a group without a lead is its rows alone.
// A film is filed as a commercial or a short film: the owner wants no other names for the kinds of film. On wide screens every row is as wide as the
// page and its frames share one height, so a row of films is a sentence: three to five of them, never two alike side by side.
export type WorkGroup = { id: string; name: Copy; lead?: string; rows: string[][]; last?: string[] };

export const filmGroups: WorkGroup[] = [
  { id: "reklame", name: { nb: "Reklame", en: "Commercials" }, lead: "savastan", rows: [["flamme", "megamo", "lalux"], ["pakken", "the-team", "glans"]] },
  { id: "kortfilm", name: { nb: "Kortfilm", en: "Short films" }, lead: "ilden", rows: [["pauserommet", "grasrota", "brodre"], ["darlig-taper", "lokern", "utoya"]], last: ["spillervinne", "hoang", "fairlane", "gatelys"] },
  { id: "reise", name: { nb: "Reise", en: "Travel" }, rows: [["tokyo", "osaka", "passages", "guangzhou"]] },
];

/** What a title alone doesn't say: who the film is for, or where it was shot. The words are the films' own categories. */
export const details: Record<string, string> = { nocco: "Spec ad", libre: "Spec ad", "onitsuka-tiger": "Spec ad", eksentrisk: "Vignette", pakken: "PUMA", flamme: "Espoil Hope", glans: "Lalux", tokyo: "Tokyo", passages: "Japan" };

// The reels in reading order, nine to a row on wide screens: people, food and lettering take turns, so the wall never
// shows two burgers side by side. All twenty-four are JØNK's, and the wall ends on the way to that project's own page.
export const reels = [
  "jonk-burgerbygg", "jonk-oskar-mathea", "jonk-wingman", "jonk-villain", "jonk-grorud", "jonk-gulldressen", "texyy", "jonk-bjorvika", "jonk-10kr",
  "jonk-appen", "jonk-apent", "jonk-kjokken", "jonk-smakstest", "jonk-premien", "jonk-oskar", "jonk-gunshot", "jonk-intervju", "jonk-kombo",
  "jonk-milkshake", "jonk-mathea", "jonk-brasil", "jonk-sheriff", "jonk-mal", "jonk-chicken",
];
/** Not on the work page, at the owner's request: In the Matrix isn't JØNK's as the other reels are, and without Brettet the
 *  phone's two rows come out even. Brettet stands on JØNK's page; In the Matrix has only its own page since Nocco took its place on the homepage (30 December). */
export const elsewhere = ["in-the-matrix", "jonk-brettet"];

/** The films made in 3D, in the 3D page's order: the owner's spec ads in a row of their own, then the vignette, which shares the next with
 *  the studio's own studies (src/lib/cgi.ts). */
export const ads = ["nocco", "libre", "onitsuka-tiger"];
export const idents = ["eksentrisk"];

export const filmsOf = ({ lead, rows, last }: WorkGroup) => [...(lead ? [lead] : []), ...rows.flat(), ...(last ?? [])];
/** Every film in the page's order, with the 3D films after the commercials and JØNK where its reels stand: what comes after a film on its page and in the player. */
export const workOrder: string[] = [...filmsOf(filmGroups[0]), ...ads, ...idents, ...filmsOf(filmGroups[1]), "jonk", ...filmsOf(filmGroups[2])];

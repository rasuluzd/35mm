import type { Copy } from "./services";

// The JØNK wall (/work/jonk): every clip once, grouped by what it was made for. Helt Texas keeps its own page too.
// At most five per chapter: every row is laid out five wide, so every phone on the page is one size.
export const jonkWall: { title: Copy; ids: string[] }[] = [
  { title: { nb: "Oskar mot Mathea", en: "Oskar vs Mathea" }, ids: ["jonk-oskar-mathea", "jonk-sheriff", "jonk-oskar", "jonk-mathea", "jonk-smakstest"] },
  { title: { nb: "Vinner Norge, vinner du", en: "If Norway wins, you win" }, ids: ["jonk-brasil", "jonk-mal", "jonk-premien", "texyy", "jonk-apent"] },
  { title: { nb: "Åpninger og events", en: "Openings and events" }, ids: ["jonk-grorud", "jonk-10kr", "jonk-gulldressen", "jonk-intervju", "jonk-bjorvika"] },
  { title: { nb: "Menyen", en: "The menu" }, ids: ["jonk-villain", "jonk-appen", "jonk-kombo", "jonk-milkshake", "jonk-chicken"] },
  { title: { nb: "Burgerne", en: "The burgers" }, ids: ["jonk-gunshot", "jonk-kjokken", "jonk-burgerbygg", "jonk-brettet", "jonk-wingman"] },
];
// Instagram views per clip, read off JØNK's grid on 2026-11-11. Clips we couldn't match to a post are left out.
export const jonkViews: Record<string, number> = {
  "jonk-oskar-mathea": 79300, "jonk-sheriff": 10900, "jonk-oskar": 3603, "jonk-mathea": 1904, "jonk-smakstest": 4065,
  "jonk-premien": 10500, texyy: 3447, "jonk-apent": 31700,
  "jonk-grorud": 47700, "jonk-10kr": 27500, "jonk-intervju": 10000,
  "jonk-wingman": 2592, "jonk-appen": 1902, "jonk-kombo": 1735, "jonk-milkshake": 2191, "jonk-chicken": 2160,
};
// The homepage's fan of phones: one clip from each kind of work, none of them Helt Texas (the services mixer shows it).
export const jonkFeature = ["jonk-gulldressen", "jonk-mathea", "jonk-oskar-mathea", "jonk-brasil", "jonk-milkshake"];
/** Views the way Instagram writes them: 3 603, then 79,3k from ten thousand. */
export function viewsLabel(n: number, locale: string) {
  const tag = locale === "nb" ? "nb-NO" : "en-GB";
  return n < 10000 ? n.toLocaleString(tag) : `${(n / 1000).toLocaleString(tag, { maximumFractionDigits: 1 })}k`;
}
/** The views of some clips (all of them by default), summed from the counts above. */
export const jonkViewsOf = (ids: string[] = Object.keys(jonkViews)) => ids.reduce((sum, id) => sum + (jonkViews[id] ?? 0), 0);

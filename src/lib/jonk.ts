import type { Copy } from "./services";

// The JØNK wall (/work/jonk): every clip once, grouped by what it was made for. Helt Texas keeps its own page too.
export const jonkWall: { title: Copy; ids: string[] }[] = [
  { title: { nb: "Oskar mot Mathea", en: "Oskar vs Mathea" }, ids: ["jonk-oskar-mathea", "jonk-sheriff", "jonk-oskar", "jonk-mathea", "jonk-smakstest", "jonk-intervju", "jonk-gulldressen"] },
  { title: { nb: "Vinner Norge, vinner du", en: "If Norway wins, you win" }, ids: ["jonk-brasil", "jonk-mal", "jonk-premien", "texyy", "jonk-apent"] },
  { title: { nb: "Åpninger og events", en: "Openings and events" }, ids: ["jonk-grorud", "jonk-10kr", "jonk-bjorvika"] },
  { title: { nb: "Menyen", en: "The menu" }, ids: ["jonk-wingman", "jonk-appen", "jonk-kombo", "jonk-milkshake", "jonk-chicken"] },
];

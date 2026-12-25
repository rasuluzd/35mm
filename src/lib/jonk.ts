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
// The homepage's fan of phones: one clip from each kind of work, none of them Villain (the services mixer shows it).
export const jonkFeature = ["jonk-gulldressen", "jonk-mathea", "jonk-oskar-mathea", "jonk-brasil", "jonk-milkshake"];

// Display titles in natural casing for the public editorial surfaces.
// Ids, slugs and media paths keep their original working names (megamo, passages, the-team …),
// so links and files stay stable while the visible title changes.
const titles: Record<string, string> = {
  ilden: "Ilden puster liv",
  tokyo: "Døgnåpent",
  megamo: "Overhand",
  texyy: "Helt Texas",
  "the-team": "Motionview",
  hoang: "Operation Deichman",
  brodre: "Brødre",
  "darlig-taper": "Dårlig taper",
  spillervinne: "Spiller for å vinne",
  lokern: "Lokern",
  pauserommet: "Pauserommet",
  passages: "Stille passasjer",
  fairlane: "Fairlane",
  pakken: "Pakken",
  savastan: "Savastan",
  grasrota: "Grasrota",
  glans: "Glans",
  gatelys: "Gatelys",
  guangzhou: "Guangzhou",
  jonk: "JØNK",
  "jonk-oskar-mathea": "Oskar × Mathea",
  "jonk-sheriff": "Ny sheriff i byen",
  "jonk-oskar": "Oskars burger",
  "jonk-mathea": "Matheas burger",
  "jonk-smakstest": "Smakstesten",
  "jonk-intervju": "Intervjuet",
  "jonk-gulldressen": "Gulldressen",
  "jonk-brasil": "Norge mot Brasil",
  "jonk-mal": "Mål",
  "jonk-premien": "Premien",
  "jonk-apent": "Åpent til 02",
  "jonk-grorud": "Åpnet på Grorud",
  "jonk-10kr": "Burger for 10 kr",
  "jonk-bjorvika": "Bjørvika",
  "jonk-wingman": "Fried Wingman",
  "jonk-villain": "Villain",
  "jonk-appen": "Bestill i appen",
  "jonk-kombo": "Kombo",
  "jonk-milkshake": "Milkshakes",
  "jonk-chicken": "Chicken & fries",
  "jonk-gunshot": "Gunshot",
  "jonk-kjokken": "Kjøkkenet",
  "jonk-burgerbygg": "Burgerbygg",
  "jonk-brettet": "Brettet",
  osaka: "Osaka",
  utoya: "Utøya",
  flamme: "Flamme",
  lalux: "Lalux",
  "in-the-matrix": "In the Matrix",
  nocco: "Nocco",
  libre: "Libre",
  "onitsuka-tiger": "Onitsuka Tiger",
  eksentrisk: "Eksentrisk",
};

export function displayFilmTitle(id: string, fallback?: string): string {
  return titles[id] || fallback || id;
}

// A project page that carries its project's name, not its film's: PUMA's page is the campaign; the film in it is Pakken.
const projects: Record<string, string> = { pakken: "PUMA: Everybody wants a pair" };
/** The name of a work's page, for its tab, link previews and search results. */
export function projectTitle(id: string, fallback?: string): string {
  return projects[id] || displayFilmTitle(id, fallback);
}

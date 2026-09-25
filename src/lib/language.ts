import type { MediaAsset, Project } from "./projects";

export type Locale = "nb" | "en";
export const LANGUAGE_COOKIE = "35mm-language";
export const siteDescription = {
  en: "Creative production for brands, agencies and artists. Campaigns, content and visual work, from a single release to an ongoing collaboration. A Syntax production company.",
  nb: "Kreativ produksjon for merkevarer, byråer og artister. Kampanjer og visuelt innhold, fra én lansering til et langsiktig samarbeid. Et produksjonsselskap fra Syntax.",
};

const strings: Record<string, string> = {
  "A figure in warm light stands before a blue gate, surrounded by fire.": "En person i varmt lys står foran en blå port, omgitt av ild.",
  "People and illuminated signs on a street in Tokyo.": "Mennesker og lysende skilt i en gate i Tokyo.",
  "A man looks up in an Oslo street, warm buildings behind him.": "En mann ser opp i en gate i Oslo, med varme fasader bak seg.",
  "A close-up of silver, diamond-set dental jewellery on a pink cast.": "Nærbilde av sølvfargede tannsmykker med diamanter på en rosa avstøpning.",
  "A boxer in headgear in the darkness of a boxing gym.": "En bokser med hjelm i en mørk boksehall.",
  "A freshly assembled burger filmed up close in a kitchen.": "En nylaget burger filmet på nært hold på et kjøkken.",
  "An eye and a face in warm amber light.": "Et øye og et ansikt i varmt ravfarget lys.",
  "Pedestrians passing the camera in Tokyo.": "Fotgjengere passerer kameraet i Tokyo.",
  "A man walks toward the camera in an Oslo street.": "En mann går mot kameraet i en gate i Oslo.",
  "A macro view of the stones and metal in dental jewellery.": "Makrobilde av steinene og metallet i tannsmykker.",
  "A gloved boxer waits beside the red ring ropes.": "En bokser med hansker venter ved de røde ringtauene.",
  "A burger held in a gloved hand in a kitchen.": "En burger holdes i en hånd med hanske på et kjøkken.",
  "A face in warm light in Ilden puster liv.": "Et ansikt i varmt lys i Ilden puster liv.",
  "People, buildings and passing trams in Oslo.": "Mennesker, bygninger og forbipasserende trikker i Oslo.",
  "Boxers training in Overhand apparel, surrounded by red ring ropes.": "Boksere i klær fra Overhand trener omgitt av røde ringtau.",
  "Two boxers spar in headguards and gloves inside a boxing ring.": "To boksere med hjelmer og hansker sparrer i en boksering.",
  "Streetwear portraits and turquoise clothing against orange graphic backgrounds.": "Portretter i gatemote og turkise klær mot oransje grafiske bakgrunner.",
  "Two models and clothing cutouts arranged against an orange background.": "To modeller og utklipte klesplagg satt sammen mot en oransje bakgrunn.",
  "A man in dark clothing and sunglasses among escalators and library shelves.": "En mann i mørke klær og solbriller blant rulletrapper og bokhyller.",
  "A man seen from above among the diagonal lines of escalators.": "En mann sett ovenfra blant rulletrappenes diagonale linjer.",
  "Friends run, ride a scooter and walk together on an Oslo street.": "Venner løper, kjører scooter og går sammen i en gate i Oslo.",
  "A close-up of a man wearing sunglasses on a city street.": "Nærbilde av en mann med solbriller i en bygate.",
  "Friends playing basketball on an outdoor court in warm evening light.": "Venner spiller basketball på en utebane i varmt kveldslys.",
  "A basketball drops through the hoop, seen from below.": "En basketball faller gjennom kurven, sett nedenfra.",
  "A white car at night and a hooded man moving through a lit passage.": "En hvit bil om natten og en mann med hette som går gjennom en opplyst passasje.",
  "A hooded man beneath the lights outside a building at night.": "En mann med hette under lysene utenfor en bygning om natten.",
  "A man waits by a lamp-lit footpath and a blue doorway at night.": "En mann venter ved en opplyst gangvei og en blå døråpning om natten.",
  "A close-up of a diamond bracelet under blue and red light.": "Nærbilde av et diamantarmbånd i blått og rødt lys.",
  "People cross the frame in front of a tall wall covered with climbing plants.": "Mennesker krysser bildet foran en høy vegg dekket av klatreplanter.",
  "An overhead view of a man on a paved path beside outdoor steps.": "En mann sett ovenfra på en steinlagt gangvei ved en utetrapp.",
  "Green hills, a rickshaw, Tokyo neon and a train crossing beside the sea.": "Grønne åser, en rickshaw, neonlys i Tokyo og en jernbaneovergang ved havet.",
  "A train passes a coastal crossing in the blue light of dusk.": "Et tog passerer en jernbaneovergang ved kysten i skumringens blå lys.",
  "A man in a cream suit beside a vintage car under a turquoise sky.": "En mann i kremfarget dress ved en veteranbil under turkis himmel.",
  "A man looks through the open window of a cream-coloured vintage car.": "En mann ser ut gjennom det åpne vinduet på en kremfarget veteranbil.",
  "City portrait": "Byportrett", "Product": "Produkt", "Culture": "Kultur", "Portrait": "Portrett", "Landscape": "Liggende",
  "Sport / Apparel": "Sport / Bekledning", "Food / Social": "Mat / Social", "Fashion / Campaign": "Mote / Kampanje",
  "Short-form": "Kortformat", "Music / Culture": "Musikk / Kultur", "Visual essay": "Visuelt essay",
  "Off duty": "Fri", "Full court": "Hele banen", "Night shift": "Nattskift", "Between rounds": "Mellom rundene",
  "The street is the set.": "Gata er settet.",
  "A yellow beanie, a brick stoop, a look into the lens. An outdoor casting and streetwear study.": "En gul lue, en murtrapp, et blikk inn i kameraet. En studie i casting og gatemote.",
  "Close enough to feel the bounce.": "Nært nok til å kjenne spretten.",
  "Ball, hands, footwork. A low camera turns an outdoor court into a performance space.": "Ball, hender, fotarbeid. Et lavt kamera gjør utebanen til en scene.",
  "Stay out a little longer.": "Bli ute litt til.",
  "A railway bridge. Passing headlights. The last blue of the day. A location study built around practical light.": "En jernbanebro. Frontlys som passerer. Dagens siste blåtime. En stedsstudie med lyset som allerede finnes.",
  "The moment after the effort.": "Øyeblikket etter innsatsen.",
  "A boxer rests in the corner. The camera stays close. A portrait study in breath, concentration and the pause before going again.": "En bokser hviler i hjørnet. Kameraet holder seg tett på. En portrettstudie i pust, konsentrasjon og pausen før neste runde.",
  "A man in a yellow beanie and denim overalls moves on a brick stoop.": "En mann i gul lue og snekkerbukse av denim beveger seg på en murtrapp.",
  "A male basketball player in a white T-shirt dribbles towards the camera on an outdoor court.": "En mannlig basketballspiller i hvit T-skjorte dribler mot kameraet på en utebane.",
  "Cars pass under a Japanese railway bridge at blue hour.": "Biler passerer under en japansk jernbanebro i blåtimen.",
  "A young male boxer catches his breath against the red corner of a boxing ring.": "En ung mannlig bokser får igjen pusten i det røde hjørnet av en boksering.",
  "The model changes his pose on the brick stoop.": "Modellen skifter positur på murtrappen.",
  "Yellow knitwear and pale denim against a dark doorway.": "Gult strikk og lys denim foran en mørk døråpning.",
  "The basketball player moves low over the ball.": "Basketballspilleren beveger seg lavt over ballen.",
  "The player faces the camera between dribbles.": "Spilleren ser mot kameraet mellom driblingene.",
  "Headlights illuminate the road beneath a railway bridge.": "Frontlys lyser opp veien under en jernbanebro.",
  "Traffic passes through the blue-hour Japanese cityscape.": "Trafikken passerer gjennom den japanske byen i blåtimen.",
  "The boxer leans against the red corner padding.": "Bokseren lener seg mot den røde hjørneputen.",
  "A close view of the boxer resting between rounds.": "Et nærbilde av bokseren som hviler mellom rundene.",
  "Source footage": "Originalopptak", "Licence": "Lisens", "Status": "Status", "Temporary motion study": "Midlertidig filmstudie",
};
const englishStrings = Object.fromEntries(Object.entries(strings).map(([en, nb]) => [nb, en]));
export function localizedText(value: string, locale: Locale) {
  return locale === "nb" ? strings[value] || value : englishStrings[value] || value;
}
export function localizedMedia(media: MediaAsset, locale: Locale): MediaAsset {
  return { ...media, alt: localizedText(media.alt, locale) };
}
export function localizedProject(project: Project, locale: Locale): Project {
  const translation = locale === "nb" ? project.translations?.nb : undefined;
  return { ...project, title: translation?.title || localizedText(project.title, locale), description: translation?.description || localizedText(project.description, locale), note: translation?.note || localizedText(project.note, locale),
    hero: localizedMedia(project.hero, locale), film: project.film ? localizedMedia(project.film, locale) : undefined,
    stills: project.stills.map((still) => ({ ...still, alt: localizedText(still.alt, locale) })),
    alternateCuts: project.alternateCuts.map((cut) => ({ ...cut, title: localizedText(cut.title, locale), media: localizedMedia(cut.media, locale) })),
    bts: project.bts.map((item) => ({ ...item, title: localizedText(item.title, locale), media: localizedMedia(item.media, locale) })),
    credits: project.credits.map((credit) => ({ ...credit, role: localizedText(credit.role, locale), name: localizedText(credit.name, locale) })),
  };
}
export function categoryLabel(category: string, locale: Locale): string {
  return locale === "en" ? ({ Atmosphere: "Travel" }[category] || category) : ({ All: "Alle", Fashion: "Mote", Movement: "Bevegelse", Atmosphere: "Reise", Portrait: "Portrett", Commercial: "Reklame", "Music video": "Musikkvideo", Culture: "Kultur", Documentary: "Dokumentar", "Post-production": "Etterarbeid", Experiment: "Eksperiment", Campaign: "Kampanje", Content: "Innhold", Product: "Produkt", "Social content": "Sosialt innhold" }[category] || localizedText(category, locale));
}
export function label(project: Project, locale: Locale): string {
  return project.study ? locale === "nb" ? "Filmstudie / Lisensierte opptak" : "Motion study / Stock footage" : project.client || categoryLabel(project.category, locale);
}

import type { MediaAsset, Project } from "./projects";

export type Locale = "nb" | "en";
export const LANGUAGE_COOKIE = "35mm-language";
export const siteDescription = {
  en: "Film and VFX studio in Oslo. Commercials, social content and 3D for businesses in every industry.",
  nb: "Film- og VFX-studio i Oslo. Reklamefilm, innhold til sosiale medier og 3D for bedrifter i alle bransjer.",
};

const strings: Record<string, string> = {
  "A drop runs down the wet glass of a perfume bottle.": "En dråpe renner ned det våte glasset på en parfymeflaske.",
  "The front glass of a camera lens with the iris behind it.": "Frontglasset på et kameraobjektiv, med blenderen bak.",
  "A person spins round and comes out in other clothes.": "En person snurrer rundt og har andre klær på seg.",
  "A perfume bottle as a line drawing, then a grey model, then the finished picture.": "En parfymeflaske som strektegning, så som grå modell og så som ferdig bilde.",
  "The same bottle with green, rose, blue and amber perfume.": "Den samme flasken med grønn, rosa, blå og gyllen parfyme.",
  "A camera lens comes apart into rings, glass and an iris.": "Et kameraobjektiv tas fra hverandre i ringer, glass og blender.",
  "A camera lens on wet stone at night, with rain on the glass.": "Et kameraobjektiv på våt stein om natten, med regn på glasset.",
  "A perfume bottle on wet stone, lit from behind.": "En parfymeflaske på våt stein, lyst opp bakfra.",
  "Diamond grillz on a plaster cast of teeth.": "Grillz med diamanter på en gipsmodell av tenner.",
  "An outfit that changes in a spin, a diamond ring, and a road sign whose figure walks.": "Et antrekk som byttes i et spinn, en ring med diamanter og et skilt der figuren går.",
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
  "Two riders in helmets and reflective vests on a motorcycle in front of an orange door.": "To personer med hjelm og refleksvest på en motorsykkel foran en oransje dør.",
  "People cross the frame in front of a tall wall covered with climbing plants.": "Mennesker krysser bildet foran en høy vegg dekket av klatreplanter.",
  "An overhead view of a man on a paved path beside outdoor steps.": "En mann sett ovenfra på en steinlagt gangvei ved en utetrapp.",
  "Green hills, a rickshaw, Tokyo neon and a train crossing beside the sea.": "Grønne åser, en rickshaw, neonlys i Tokyo og en jernbaneovergang ved havet.",
  "A train passes a coastal crossing in the blue light of dusk.": "Et tog passerer en jernbaneovergang ved kysten i skumringens blå lys.",
  "A two-tone vintage Ford Fairlane on a tree-lined country road.": "En tofarget Ford Fairlane på en landevei med trær.",
  "The driver smiles through the window of the Fairlane.": "Sjåføren smiler gjennom vinduet på Fairlanen.",
  "Friends in dark tracksuits move through a courtyard between Oslo apartment blocks.": "Venner i mørke treningsdresser i en bakgård mellom boligblokker i Oslo.",
  "A suede sneaker steps out of its box on the asphalt.": "En semsket sko trer ut av esken på asfalten.",
  "A man in a chain and hoodie smiles on an Oslo street.": "En mann med kjede og hettegenser smiler i en gate i Oslo.",
  "A navy track jacket with a red stripe and the Savastan script.": "En marineblå treningsjakke med rød stripe og Savastan-skrift.",
  "Young footballers jog across a pitch in blue kit.": "Unge fotballspillere i blå drakter jogger over banen.",
  "A coach draws up the plan on a whiteboard in the changing room.": "En trener tegner opp planen på en tavle i garderoben.",
  "An iced-out pendant on a chain catches the light in a dark room.": "Et iset anheng i kjede fanger lyset i et mørkt rom.",
  "Diamond-set rings on a hand in low light.": "Diamantringer på en hånd i svakt lys.",
  "A man stands alone under a streetlight in a dark garden.": "En mann står alene under en gatelykt i en mørk hage.",
  "A close face looks up into the night.": "Et ansikt på nært hold ser opp i natten.",
  "Burgers, milkshakes, a gold suit and Norway shirts: quick cuts from JØNK's social videos.": "Burgere, milkshakes, en gulldress og norgesdrakter: raske klipp fra JØNKs videoer.",
  "Two hosts present a new burger in front of a JØNK restaurant.": "To programledere presenterer en ny burger foran en JØNK-restaurant.",
  "A burger and fries, then a yellow card announcing a new sheriff in town.": "En burger og pommes, så et gult kort: ny sheriff i byen.",
  "Mustard, ketchup and a glossy bun land on a stacked burger.": "Sennep, ketchup og et blankt brød på en høy burger.",
  "Sauce, crispy chicken and cheese are built into a burger.": "Saus, sprø kylling og ost bygges til en burger.",
  "Two people taste burgers at a table under a large portrait.": "To personer smaker burgere ved et bord under et stort portrett.",
  "A man in a gold suit is interviewed with a microphone in a kitchen.": "En mann i gulldress blir intervjuet med mikrofon på et kjøkken.",
  "A man in a gold suit walks through a crowd at an event.": "En mann i gulldress går gjennom folkemengden på et event.",
  "A host in a red Norway shirt with a microphone outside JØNK.": "En programleder i rød norgesdrakt med mikrofon utenfor JØNK.",
  "A goal on a phone screen, then a burger box opens.": "Et mål på en mobilskjerm, så åpnes en burgerboks.",
  "An animated football flies into a goal and a burger appears.": "En animert fotball flyr i mål, og en burger dukker opp.",
  "A host in a red football shirt announces late opening hours in a kitchen.": "En programleder i rød fotballdrakt forteller om sene åpningstider på et kjøkken.",
  "A new JØNK restaurant with yellow walls, a lit sign and fries in the kitchen.": "En ny JØNK-restaurant med gule vegger, et lysende skilt og pommes på kjøkkenet.",
  "A host in sunglasses holds up a cheeseburger outside JØNK.": "En programleder med solbriller holder opp en cheeseburger utenfor JØNK.",
  "Pink balloons and stacks of green JØNK boxes at a waterfront event.": "Rosa ballonger og stabler av grønne JØNK-bokser på et event ved sjøen.",
  "An animated fried chicken burger lands on a yellow background.": "En animert kyllingburger lander på gul bakgrunn.",
  "A tray with a burger, onion rings and a cola, labelled by a cursor.": "Et brett med burger, løkringer og cola, merket med en markør.",
  "A burger, a milkshake and chicken fries swap places on a tray.": "En burger, en milkshake og chicken fries bytter plass på et brett.",
  "Three milkshakes in a row on a counter.": "Tre milkshakes på rad på en disk.",
  "A gloved hand holds a box of loaded chicken fries.": "En hånd med hanske holder en boks med chicken fries.",
  "City portrait": "Byportrett", "Product": "Produkt", "Culture": "Kultur", "Portrait": "Portrett", "Landscape": "Liggende",
  "Sport / Apparel": "Sport / Bekledning", "Food / Social": "Mat / Social", "Fashion / Campaign": "Mote / Kampanje",
  "Short-form": "Kortformat", "Music / Culture": "Musikk / Kultur", "Visual essay": "Visuelt essay",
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

import type { Copy } from "./services";

const copy = (nb: string, en: string): Copy => ({ nb, en });

/** Web media from assets/cgi-cases/package.py: a full-size encode and a 720 px one for phones, each with a frame-0 poster. */
export type CgiMedia = { src: string; mobileSrc: string; poster: string; mobilePoster: string };
const media = (name: string): CgiMedia => ({
  src: `/media/cgi-cases/${name}.mp4`, mobileSrc: `/media/cgi-cases/${name}-720.mp4`,
  poster: `/media/cgi-cases/${name}.webp`, mobilePoster: `/media/cgi-cases/${name}-720.webp`,
});

// The breakdown loops cut, without wipes, at frames 54, 96 and 174 of 192 (24 fps): model, light, final, model.
const FPS = 24;
export const cgiStages = [
  { id: "model", title: copy("Modell", "Model"), note: copy("Geometrien, slik den er bygget.", "The geometry, as it is built."), from: 0 },
  { id: "light", title: copy("Lys", "Light"), note: copy("Lys og form, før materialene.", "Light and form, before the materials."), from: 53 / FPS },
  { id: "final", title: copy("Ferdig", "Final"), note: copy("Materialer, lys og kamera i det ferdige bildet.", "Materials, light and camera in the finished image."), from: 95 / FPS },
];
export const stageAt = (time: number) => time < 53 / FPS ? 0 : time < 95 / FPS ? 1 : time < 173 / FPS ? 2 : 0;

export type CgiStudy = {
  id: "product" | "logo" | "space"; title: Copy; lead: Copy; body: Copy;
  build: { label: Copy; text: Copy }[]; uses: Copy; media: CgiMedia;
};

// What each study is, as built in assets/cgi-cases (product.py, logo.py, space.py). Studio studies, not client work.
export const cgiStudies: CgiStudy[] = [
  {
    id: "product", title: copy("Produkt", "Product"),
    lead: copy("Produktet i 3D, før det finnes.", "The product in 3D, before it exists."),
    body: copy(
      "En tenkt rabarbrabrus i en vanlig 330 ml boks. Boksen er dreid fra en målt profil, med lokk, nagle og fliken som på en ekte boks. Etiketten er designet og trykt på, og kondens og to rennende dråper gjør den kald.",
      "A made-up rhubarb soda in a standard 330 ml can. The can is lathed from a measured profile, with the lid, rivet and tab of a real one. The label is designed and printed on, and condensation and two running drops make it cold.",
    ),
    build: [
      { label: copy("Modell", "Model"), text: copy("Dreid fra profilen: lokk, nagle, fliken og falser.", "Lathed from the profile: lid, rivet, tab and seams.") },
      { label: copy("Materialer", "Materials"), text: copy("Lakk og trykk på aluminium, børstet metall og vanndråper.", "Varnish and print on aluminium, brushed metal and water drops.") },
      { label: copy("Lys", "Light"), text: copy("To lysstriper tegner formen, og et eget glimt lyser opp dråpene.", "Two strip lights draw the shape; a separate glint lights the drops.") },
      { label: copy("Bevegelse", "Motion"), text: copy("Én rotasjon på åtte sekunder, som bremser ved forsiden.", "One turn in eight seconds, slowing at the front.") },
    ],
    uses: copy("Lanseringer, nettbutikk, annonser og emballasjevarianter.", "Launches, online shops, ads and packaging variants."),
    media: media("product"),
  },
  {
    id: "logo", title: copy("Logo", "Logo"),
    lead: copy("Logoen som et fysisk objekt.", "The mark as a physical object."),
    body: copy(
      "35MM-merket hentet rett fra vektorfilen og frest ut i aluminium. Det står på et gulv av slipt svart stein, og en høy lysboks på skinne sveiper over flatene.",
      "The 35MM mark taken straight from the vector file and machined in aluminium. It stands on a honed black-stone floor while a tall softbox on a rail sweeps across its faces.",
    ),
    build: [
      { label: copy("Modell", "Model"), text: copy("Bygget fra SVG-en, med 45° fas på kantene.", "Built from the SVG, with a 45° chamfer on the edges.") },
      { label: copy("Materialer", "Materials"), text: copy("Tre overflater: børstet front, satinert fas og frest side.", "Three finishes: brushed faces, satin chamfers and milled sides.") },
      { label: copy("Lys", "Light"), text: copy("Et sidelys river over merket, og lysboksen speiles i metallet.", "A raking key from the side, and the softbox reflected in the metal.") },
      { label: copy("Bevegelse", "Motion"), text: copy("Kameraet driver sakte mens lyset krysser merket.", "The camera drifts while the light crosses the mark.") },
    ],
    uses: copy("Intro og sluttplakat, kampanjer, skjermer og sosiale flater.", "Intros and end cards, campaigns, screens and social."),
    media: media("logo"),
  },
  {
    id: "space", title: copy("Miljø", "Set"),
    lead: copy("Et rom som ikke finnes.", "A room that doesn't exist."),
    body: copy(
      "En hall i kalkpuss med en arkade ut mot en terrasse over havet. Lav sol vandrer bak buene, og lyset går som stråler gjennom disen og over terrazzogulvet. I midten står en bronsekule på en sokkel av travertin.",
      "A lime-plaster hall with an arcade onto a terrace above the sea. A low sun moves behind the arches, and the light falls as shafts through the haze and across the terrazzo floor. In the middle, a bronze sphere on a travertine plinth.",
    ),
    build: [
      { label: copy("Modell", "Model"), text: copy("Hele rommet bygget fra mål, uten ferdige modeller.", "The whole room built from measurements, no stock models.") },
      { label: copy("Materialer", "Materials"), text: copy("Kalkpuss, terrazzo, travertin og bronse.", "Lime plaster, terrazzo, travertine and bronze.") },
      { label: copy("Lys", "Light"), text: copy("Sol og himmel, med dis som gjør lyset synlig.", "Sun and sky, with haze that makes the light visible.") },
      { label: copy("Bevegelse", "Motion"), text: copy("Sola svinger gjennom buene i løpet av loopen.", "The sun swings through the arches over the loop.") },
    ],
    uses: copy("Kulisser, produktbakgrunner, musikkvideo og kampanjebilder.", "Sets, product backdrops, music videos and campaign images."),
    media: media("space"),
  },
];

// The reel (package.py REEL): six 4 s shots in one file, so every change of shot is a straight cut in the picture.
// Three are the studies' own loops; three are the extra camera moves in hero_cameras.py.
export const cgiReel = {
  ...media("reel"),
  shotSeconds: 4,
  shots: [
    { study: "product", label: copy("Boks, 330 ml", "Can, 330 ml") },
    { study: "space", label: copy("Arkade, sola kommer rundt", "Arcade, the sun comes round") },
    { study: "logo", label: copy("Lysboks på skinne", "Softbox on a rail") },
    { study: "product", label: copy("Nærbilde, kondens", "Close-up, condensation") },
    { study: "space", label: copy("Stråler gjennom disen", "Shafts through the haze") },
    { study: "logo", label: copy("Frest aluminium", "Machined aluminium") },
  ] satisfies { study: CgiStudy["id"]; label: Copy }[],
};
export const cgiStudyTitle = (id: CgiStudy["id"]) => cgiStudies.find(study => study.id === id)!.title;

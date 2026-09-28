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
  { id: "final", title: copy("Ferdig", "Final"), note: copy("Materialer, lys og kamera.", "Materials, light and camera."), from: 95 / FPS },
];
export const stageAt = (time: number) => time < 53 / FPS ? 0 : time < 95 / FPS ? 1 : time < 173 / FPS ? 2 : 0;

export type CgiStudy = {
  id: "product" | "logo" | "space"; title: Copy; lead: Copy; media: CgiMedia;
};

// What each study is, as built in assets/cgi-cases (product.py, logo.py, space.py). Studio studies, not client work.
export const cgiStudies: CgiStudy[] = [
  {
    id: "product", title: copy("Produkt", "Product"),
    lead: copy("Produktet i 3D, før det finnes.", "The product in 3D, before it exists."),
    media: media("product"),
  },
  {
    id: "logo", title: copy("Logo", "Logo"),
    lead: copy("Logoen som et fysisk objekt.", "The mark as a physical object."),
    media: media("logo"),
  },
  {
    id: "space", title: copy("Miljø", "Set"),
    lead: copy("Et rom som ikke finnes.", "A room that doesn't exist."),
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

import type { Copy } from "./services";

const copy = (nb: string, en: string): Copy => ({ nb, en });

/** Web media from assets/cgi-cases/package.py: a full-size encode and a 720 px one for phones, each with a frame-0 poster. */
export type CgiMedia = { src: string; mobileSrc: string; poster: string; mobilePoster: string };
const media = (name: string): CgiMedia => ({
  src: `/media/cgi-cases/${name}.mp4`, mobileSrc: `/media/cgi-cases/${name}-720.mp4`,
  poster: `/media/cgi-cases/${name}.webp`, mobilePoster: `/media/cgi-cases/${name}-720.webp`,
});

export type CgiStudy = {
  id: "product" | "logo" | "space"; title: Copy; lead: Copy;
};

// What each study is, as built in assets/cgi-cases (product.py, logo.py, space.py). Studio studies, not client work.
// The 3D page shows each as its build pair (<id>-build.mp4: finished render beside wireframe, see package.py).
export const cgiStudies: CgiStudy[] = [
  {
    id: "product", title: copy("Produkt", "Product"),
    lead: copy("Produktet i 3D, før det finnes.", "The product in 3D, before it exists."),
  },
  {
    id: "logo", title: copy("Logo", "Logo"),
    lead: copy("Logoen som et fysisk objekt.", "The mark as a physical object."),
  },
  {
    id: "space", title: copy("Miljø", "Set"),
    lead: copy("Et rom som ikke finnes.", "A room that doesn't exist."),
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

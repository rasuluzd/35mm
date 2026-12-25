import type { MediaAsset } from "./projects";
import type { Copy } from "./services";

const copy = (nb: string, en: string): Copy => ({ nb, en });

export type CgiStudy = { id: "lens" | "perfume" | "grillz" | "lalux"; title: Copy; lead: Copy; alt: string };
/** What else package.py cuts for the 3D page: two close shots, the drawing that becomes the picture, the same bottle in four
 *  colours, and the lens that comes apart. */
export const cgiClips = ["perfume-close", "lens-close", "perfume-made", "perfume-colours", "lens-open"] as const;

/** Web media from assets/cgi-cases/package.py: a full-size encode and a 720 px one for phones, each with a frame-0 poster.
 *  Everything is 4:5 but the lens that comes apart: scope on wide screens, and a 4:5 shot of its own on phones. */
export const cgiMedia = (name: CgiStudy["id"] | (typeof cgiClips)[number], alt = ""): MediaAsset => ({
  src: `/media/cgi-cases/${name}.mp4`, mobileSrc: `/media/cgi-cases/${name}-720.mp4`,
  poster: `/media/cgi-cases/${name}.webp`, mobilePoster: `/media/cgi-cases/${name}-720.webp`,
  aspectRatio: name === "lens-open" ? "64 / 27" : "4 / 5", position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final",
});

// What each example is. Three studio studies built in assets/cgi-cases (lens.py, perfume.py, grillz.py; the grillz start from our
// model for Lalux), and three effects from the film for Lalux in one cut: the outfit, the ring and the road sign.
export const cgiStudies: CgiStudy[] = [
  {
    id: "lens", title: copy("Objektiv", "Lens"),
    lead: copy("Hver lamell i blenderen er bygget.", "Every blade of the iris is built."),
    alt: "A camera lens on wet stone at night, with rain on the glass.",
  },
  {
    id: "perfume", title: copy("Parfyme", "Perfume"),
    lead: copy("Glass, væske og lys bakfra.", "Glass, liquid and light from behind."),
    alt: "A perfume bottle on wet stone, lit from behind.",
  },
  {
    id: "grillz", title: copy("Grillz", "Grillz"),
    lead: copy("Sølv og diamanter, uten fotografering.", "Silver and diamonds, without a shoot."),
    alt: "Diamond grillz on a plaster cast of teeth.",
  },
  {
    id: "lalux", title: copy("Lalux", "Lalux"),
    lead: copy("Tre effekter fra reklamefilmen.", "Three effects from the commercial."),
    alt: "An outfit that changes in a spin, a diamond ring, and a road sign whose figure walks.",
  },
];

/** The studio's own studies. Lalux is cut from a film with a place of its own on /work, so that page shows these three. */
export const ownStudies = cgiStudies.filter(({ id }) => id !== "lalux");

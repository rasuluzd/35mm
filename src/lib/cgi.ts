import type { MediaAsset } from "./projects";
import type { Copy } from "./services";

const copy = (nb: string, en: string): Copy => ({ nb, en });

export type CgiStudy = { id: "forest" | "perfume" | "grillz" | "lalux"; title: Copy; alt: string };
/** What else package.py cuts for the 3D page: the grillz that turn, the drawing that becomes the picture, the same bottle in four
 *  colours, the forest that fades over to its grey model and back, the owner's upright edit of it, and the owner's ad for the yellow shoe. The menu and /work are cut from "forest-wide",
 *  the finished film alone. */
export const cgiClips = ["grillz-turn", "perfume-made", "perfume-colours", "forest-wide", "forest-made", "forest-reel", "shoe"] as const;

/** Web media from assets/cgi-cases/package.py: a full-size encode and a smaller one for phones, each with a frame-0 poster.
 *  Everything is 4:5 but the whole films of the forest and the shoe: the owner wants all of them seen. On phones "forest-made" is the
 *  upright one, which fills the screen (service-cgi.css gives it that shape there). */
export const cgiMedia = (name: CgiStudy["id"] | (typeof cgiClips)[number], alt = ""): MediaAsset => ({
  src: `/media/cgi-cases/${name}.mp4`, mobileSrc: `/media/cgi-cases/${name}-720.mp4`,
  poster: `/media/cgi-cases/${name}.webp`, mobilePoster: `/media/cgi-cases/${name}-720.webp`,
  aspectRatio: name === "forest-wide" || name === "forest-made" ? "64 / 27" : name === "forest-reel" || name === "shoe" ? "9 / 16" : "4 / 5", position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final",
});

// What each example is. Three studio studies built in assets/cgi-cases (forest/, perfume.py, grillz.py; the grillz start from our
// model for Lalux), and three effects from the film for Lalux in one cut: the outfit, the ring and the road sign.
export const cgiStudies: CgiStudy[] = [
  { id: "forest", title: copy("Skogen", "The forest"), alt: "Old television sets piled on a table in a forest at night, each with one of our films on." },
  { id: "perfume", title: copy("Parfyme", "Perfume"), alt: "A perfume bottle on wet stone, lit from behind." },
  { id: "grillz", title: copy("Grillz", "Grillz"), alt: "Diamond grillz on a plaster cast of teeth." },
  { id: "lalux", title: copy("Lalux", "Lalux"), alt: "An outfit that changes in a spin, a diamond ring, and a road sign whose figure walks." },
];

/** The studio's own studies. Lalux is cut from a film with a place of its own on /work, so that page shows these three. */
export const ownStudies = cgiStudies.filter(({ id }) => id !== "lalux");

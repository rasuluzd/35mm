import type { MediaAsset } from "./projects";
import type { Copy } from "./services";

const copy = (nb: string, en: string): Copy => ({ nb, en });

export type CgiStudy = { id: "forest" | "libre" | "grillz" | "lalux"; title: Copy; alt: string };
/** What else package.py cuts. The 3D page shows "forest-made" (the forest that fades over to its grey model and back) and "shoe",
 *  "nocco" (the owner's ads for the yellow shoe and the can) and "eksentrisk" (the vignette). The menu and /work are cut from "forest-wide". The homepage's 3D card
 *  shows "forest-wide", and "forest-reel" on phones. No page shows "grillz-turn" or the forest in 4:5. */
export const cgiClips = ["grillz-turn", "forest-wide", "forest-made", "forest-reel", "shoe", "nocco", "eksentrisk"] as const;

/** Web media from assets/cgi-cases/package.py: a full-size encode and a smaller one for phones, each with a frame-0 poster.
 *  Everything is 4:5 but the whole films of the forest, the shoe, the perfume, the can, the vignette and Lalux: the owner wants all of them seen. On phones "forest-made" and
 *  "shoe" are the upright ones, "eksentrisk" is 10:9 and "lalux" is 4:5 (service-cgi.css gives them those shapes there). */
export const cgiMedia = (name: CgiStudy["id"] | (typeof cgiClips)[number], alt = ""): MediaAsset => ({
  src: `/media/cgi-cases/${name}.mp4`, mobileSrc: `/media/cgi-cases/${name}-720.mp4`,
  poster: `/media/cgi-cases/${name}.webp`, mobilePoster: `/media/cgi-cases/${name}-720.webp`,
  aspectRatio: name === "forest-wide" || name === "forest-made" ? "64 / 27" : name === "shoe" || name === "eksentrisk" ? "16 / 9" : name === "forest-reel" || name === "libre" || name === "nocco" ? "9 / 16" : name === "lalux" ? "4 / 3" : "4 / 5", position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final",
});

// What each example is. Two studio studies built in assets/cgi-cases (forest/, grillz.py; the grillz start from our model for
// Lalux), the owner's ad for a perfume, and three effects from the film for Lalux in one cut: the outfit, the ring and the road sign.
export const cgiStudies: CgiStudy[] = [
  { id: "forest", title: copy("Skogen", "The forest"), alt: "Old television sets piled on a table in a forest at night, each with one of our films on." },
  { id: "libre", title: copy("Parfyme", "Perfume"), alt: "A perfume bottle with gold letters, close up, on wet stone and in a bed of white orange blossoms." },
  { id: "grillz", title: copy("Grillz", "Grillz"), alt: "Diamond grillz on a plaster cast of teeth." },
  { id: "lalux", title: copy("Lalux", "Lalux"), alt: "An outfit that changes in a spin, a diamond ring, and a road sign whose figure walks." },
];

/** The studio's own studies. Lalux and the perfume are films with a place of their own on /work, so that page shows these two. */
export const ownStudies = cgiStudies.filter(({ id }) => id !== "lalux" && id !== "libre");

// The hero's edit. Each film plays once, start to finish, and is cut on its last frame: nothing in the hero loops.
// The next film loads under its plane shortly before the cut and starts on it. The planes change one at a time:
// when both films would end within GAP of each other, the one due first is cut early, so the other still changes GAP later.
export const CUE = 3; // seconds before a cut that the next film starts loading under the plane
export const GAP = 1.6; // the least time between the two planes' cuts
export const STILL = 8; // how long a film that never starts (autoplay refused) holds its first frame
export const HOLD = 2.5; // the longest a finished film covers the next one while that one starts
export const LAST_FRAME = .05; // cut this close to the end, so a film's last frame holds for a frame at most

export type Plane = "main" | "companion";
export const planes = ["main", "companion"] as const;
export const otherPlane = (plane: Plane): Plane => plane === "main" ? "companion" : "main";
// `film` is on screen; `cued` waits under it on its first frame; `outgoing` has finished and covers the cut until `film` plays.
export type Reel = { film: number; cued: number | null; outgoing: number | null };
// `queued` is the next film in line of `count` (the hero's films, by index); the queue runs round in order.
export type Programme = Record<Plane, Reel> & { queued: number; count: number };

export const openingProgramme = (count: number): Programme => ({ main: { film: 0, cued: null, outgoing: null }, companion: { film: 1, cued: null, outgoing: null }, queued: 2 % count, count });
const next = (programme: Programme) => (programme.queued + 1) % programme.count;

/** The next film in the queue loads under the plane. */
export function cue(programme: Programme, plane: Plane, film: number): Programme {
  const reel = programme[plane];
  if (reel.film !== film || reel.cued !== null) return programme;
  return { ...programme, [plane]: { ...reel, cued: programme.queued }, queued: next(programme) };
}

/** A straight cut to the cued film. Only one plane holds a finished film at a time. */
export function cut(programme: Programme, plane: Plane, film: number): Programme {
  const reel = programme[plane];
  if (reel.film !== film) return programme;
  const other = otherPlane(plane);
  return {
    ...programme,
    [plane]: { film: reel.cued ?? programme.queued, cued: null, outgoing: film },
    [other]: { ...programme[other], outgoing: null },
    queued: reel.cued === null ? next(programme) : programme.queued,
  };
}

export function release(programme: Programme, plane: Plane, film: number): Programme {
  return programme[plane].outgoing === film ? { ...programme, [plane]: { ...programme[plane], outgoing: null } } : programme;
}

/** Seconds until each plane's cut, from the time each film has left: the first is cut early if the two would meet. */
export function due(left: Record<Plane, number>): Record<Plane, number> {
  const first: Plane = left.main <= left.companion ? "main" : "companion";
  return { ...left, [first]: Math.min(left[first], left[otherPlane(first)] - GAP) };
}

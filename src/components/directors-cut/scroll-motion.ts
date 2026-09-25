// GSAP and ScrollTrigger only drive scrubbed scroll motion, which can start a moment after the first paint.
// Loading them on demand keeps both out of the bundle that has to run before the hero is shown.
let loading: Promise<typeof import("gsap").gsap> | null = null;

export function loadScrollMotion() {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    return gsap;
  });
  return loading;
}

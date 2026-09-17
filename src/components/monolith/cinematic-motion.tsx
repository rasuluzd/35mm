"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useMotion } from "../motion-provider";

type Gesture = "gate" | "focus" | "studio" | "close" | "proof";
type Moment = { element: HTMLElement; gesture: Gesture };

const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
const frames: Record<Gesture, Keyframe[]> = {
  gate: [
    { clipPath: "inset(7% 0 7% 0)", opacity: 0.78 },
    { clipPath: "inset(0% 0 0% 0)", opacity: 1 },
  ],
  focus: [
    { filter: "blur(2px)", opacity: 0.72 },
    { filter: "blur(0px)", opacity: 1 },
  ],
  studio: [
    { clipPath: "inset(0 5% 0 0)", opacity: 0.8 },
    { clipPath: "inset(0 0% 0 0)", opacity: 1 },
  ],
  close: [
    { transform: "translateY(10px)", opacity: 0.8 },
    { transform: "translateY(0px)", opacity: 1 },
  ],
  proof: [
    { clipPath: "inset(0 3% 0 3%)", opacity: 0.68 },
    { clipPath: "inset(0 0% 0 0%)", opacity: 1 },
  ],
};
const durations: Record<Gesture, number> = { gate: 700, focus: 600, studio: 650, close: 650, proof: 500 };

/** Finite, once-per-frame entrances. The server-rendered page is fully visible. */
export function useCinematicMotion(root: RefObject<HTMLElement | null>) {
  const { playing, reduced } = useMotion();
  const seen = useRef(new WeakSet<HTMLElement>());

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    page.setAttribute("data-cinematic-motion", "paused");
    if (!playing || reduced || !window.IntersectionObserver || !HTMLElement.prototype.animate) return;

    const moments: Moment[] = [];
    const add = (selector: string, gesture: Gesture) => {
      page.querySelectorAll<HTMLElement>(selector).forEach((element) => moments.push({ element, gesture }));
    };
    add(".m-campaign-edit .m-work-frame", "gate");
    add(".m-introduction-copy h2", "focus");
    add(".m-studio-visual .m-work-frame", "studio");
    add(".m-footer-top > a:not(.m-footer-contact)", "close");
    add(".m-capability-proof", "proof");

    const byElement = new Map(moments.map((moment) => [moment.element, moment]));
    const visible = new Set<HTMLElement>();
    const running = new Map<HTMLElement, Animation>();

    const finish = (element: HTMLElement) => {
      const animation = running.get(element);
      if (!animation) return;
      animation.onfinish = null;
      animation.cancel(); // Release the effect; the authored CSS is the final state.
      running.delete(element);
    };
    const animate = ({ element, gesture }: Moment) => {
      if (document.hidden || !visible.has(element)) return;
      const target = gesture === "gate" || gesture === "studio"
        ? element.querySelector<HTMLElement>(".m-image-link")
        : gesture === "proof"
          ? element.querySelector<HTMLElement>(".m-proof-frame > .motion-media")
          : element;
      if (!target) return;
      finish(element);
      seen.current.add(element);
      const animation = target.animate(frames[gesture], { duration: durations[gesture], easing: ease });
      running.set(element, animation);
      animation.onfinish = () => finish(element);
    };

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (!entry.isIntersecting) {
          visible.delete(element);
          finish(element);
          continue;
        }
        visible.add(element);
        const moment = byElement.get(element);
        if (moment && !seen.current.has(element)) animate(moment);
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    moments.forEach(({ element }) => observer.observe(element));

    // The existing React media key changes on selection. Only that new shot cuts in.
    const proof = moments.find(({ gesture }) => gesture === "proof");
    const proofFrame = proof?.element.querySelector<HTMLElement>(".m-proof-frame");
    let proofMedia = proofFrame?.firstElementChild;
    const cuts = proofFrame && proof ? new MutationObserver(() => {
      const next = proofFrame.firstElementChild;
      if (next && next !== proofMedia) {
        proofMedia = next;
        animate(proof);
      }
    }) : null;
    if (proofFrame) cuts?.observe(proofFrame, { childList: true });

    const syncVisibility = () => {
      page.setAttribute("data-cinematic-motion", document.hidden ? "paused" : "running");
      if (document.hidden) {
        [...running.keys()].forEach(finish);
        return;
      }
      moments.forEach((moment) => {
        if (!seen.current.has(moment.element)) animate(moment);
      });
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);

    return () => {
      observer.disconnect();
      cuts?.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      [...running.keys()].forEach(finish);
      page.setAttribute("data-cinematic-motion", "paused");
    };
  }, [playing, reduced, root]);
}

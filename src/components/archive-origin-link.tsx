"use client";

import Link from "next/link";
import { useEffect, type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "onClick" | "onNavigate">;

// The archive remains server rendered. Only the return location needs the browser.
export function ArchiveOriginLink(props: Props) {
  return <Link {...props} onNavigate={() => {
    if (window.location.pathname !== "/work") return;
    try {
      sessionStorage.setItem("35mm:archive-origin", window.location.pathname + window.location.search + window.location.hash);
      sessionStorage.setItem("35mm:archive-scroll", String(window.scrollY));
      sessionStorage.removeItem("35mm:archive-restore");
    } catch { /* A normal project link still works when storage is unavailable. */ }
  }} />;
}

export function ArchiveScrollRestore() {
  useEffect(() => {
    let frame = 0;
    try {
      const origin = window.location.pathname + window.location.search + window.location.hash;
      if (sessionStorage.getItem("35mm:archive-restore") !== origin) return;
      if (sessionStorage.getItem("35mm:archive-origin") !== origin) return;
      const top = Number(sessionStorage.getItem("35mm:archive-scroll"));
      if (!Number.isFinite(top) || top < 0) return;
      // Both frames run after the destination DOM and the router's scroll step.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          try { sessionStorage.removeItem("35mm:archive-restore"); } catch { /* Scrolling does not require writable storage. */ }
          window.scrollTo({ top, behavior: "instant" });
        });
      });
    } catch { /* Browser Back and the archive URL remain available. */ }
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}

// Browser Back (or an iOS/Android back swipe) into an archive URL that carries a #fragment
// makes the router jump to the anchor. The last traversal time lets the archive return the
// visitor to where they were instead. Recorded at module level: /work is unmounted when it fires.
let traversedAt = -Infinity;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { traversedAt = performance.now(); });

export function ArchiveReturn() {
  useEffect(() => {
    if (performance.now() - traversedAt > 3000) return;
    let top: number;
    try {
      if (sessionStorage.getItem("35mm:archive-origin") !== location.pathname + location.search + location.hash) return;
      top = Number(sessionStorage.getItem("35mm:archive-scroll"));
    } catch { return; }
    if (!Number.isFinite(top) || top <= 0) return;
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: "instant" }); }); });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}

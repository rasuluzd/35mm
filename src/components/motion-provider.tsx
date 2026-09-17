"use client";
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Play } from "./icons";
import { useLanguage } from "./language-provider";
type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };
function connection() { return (navigator as Navigator & { connection?: Connection }).connection; }
function preference() { const network = connection(); return window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(network?.saveData) || ["slow-2g", "2g"].includes(network?.effectiveType || ""); }
function subscribe(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)"); const network = connection();
  query.addEventListener("change", callback); network?.addEventListener("change", callback);
  return () => { query.removeEventListener("change", callback); network?.removeEventListener("change", callback); };
}
const MotionContext = createContext({ playing: false, paused: false, reduced: true, toggle: () => {}, setPlayerOpen: (() => {}) as (open: boolean) => void });
export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribe, preference, () => true); const [paused, setPaused] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const playing = !reduced && !paused && !playerOpen;
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = playing ? "running" : "paused";
    root.dataset.motionPreference = reduced ? "reduced" : "full";
    root.dataset.motionUserPaused = paused ? "true" : "false";
  }, [playing, reduced, paused]);
  useEffect(() => () => {
    delete document.documentElement.dataset.motion;
    delete document.documentElement.dataset.motionPreference;
    delete document.documentElement.dataset.motionUserPaused;
  }, []);
  return <MotionContext.Provider value={{ playing, paused, reduced, toggle: () => setPaused((value) => !value), setPlayerOpen }}>{children}</MotionContext.Provider>;
}
export function useMotion() { return useContext(MotionContext); }
export function MotionPreference() {
  const { paused, reduced, toggle } = useMotion();
  const { t } = useLanguage();
  return <label className="dc-motion-preference"><input type="checkbox" checked={paused || reduced} disabled={reduced} onChange={toggle} /><span>{t("Reduce motion", "Reduser bevegelse")}</span></label>;
}
export function MotionToggle({ className = "" }: { className?: string }) {
  const { playing, reduced, toggle } = useMotion();
  const { t } = useLanguage();
  return <button className={`motion-toggle ${className}`} onClick={toggle} disabled={reduced} aria-label={reduced ? t("Automatic motion off for your motion or data preference", "Automatisk avspilling er av i tråd med innstillingene dine for bevegelse eller databruk") : playing ? t("Pause all motion", "Sett all bevegelse på pause") : t("Play motion", "Spill av bevegelse")}><Play paused={!playing} /><span>{reduced ? t("Motion off", "Bevegelse av") : playing ? t("Pause motion", "Pause") : t("Play motion", "Spill av")}</span></button>;
}

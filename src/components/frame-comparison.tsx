"use client";
import { useState, type CSSProperties } from "react";
import Image from "next/image";
import type { VfxBreakdown } from "@/lib/projects";
import { useLanguage } from "./language-provider";
// Render only with approved source/final pairs. Identity experiments never populate this component.
export function FrameComparison({ breakdown }: { breakdown: VfxBreakdown }) {
  const [split, setSplit] = useState(50); const { t } = useLanguage();
  return <figure className="frame-comparison"><div className="comparison-stage" style={{"--cut": `${split}%`, aspectRatio: breakdown.aspectRatio} as CSSProperties}><Image src={breakdown.after} alt={breakdown.afterAlt} fill sizes="100vw" /><div className="comparison-before"><Image src={breakdown.before} alt={breakdown.beforeAlt} fill sizes="100vw" /></div><input type="range" min={0} max={100} value={split} onChange={e => setSplit(Number(e.target.value))} aria-label={t("Compare captured and final frame", "Sammenlign opptak og ferdig bilde")} /></div><figcaption><span>{t("Captured / Final", "Opptak / Ferdig")}</span>{breakdown.caption}</figcaption></figure>;
}

"use client";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "./language-provider";
import { Arrow } from "./icons";
import { useMotion } from "./motion-provider";

// A hand-traced vector matte clips the unchanged licensed source frame.
// This is interface compositing, not a fabricated commissioned VFX breakdown.
const subjectOutline = "M 747 900 L 737 869 Q 732 850 742 829 L 748 746 Q 743 699 752 667 L 762 600 Q 766 581 774 572 L 782 548 Q 777 498 775 461 L 773 432 Q 716 412 676 380 Q 643 360 638 337 Q 635 323 644 307 L 688 254 L 717 229 L 737 216 L 750 225 L 768 207 L 788 189 L 800 174 L 807 158 Q 812 150 817 155 L 817 162 L 811 177 L 819 174 L 833 149 Q 837 142 843 145 L 842 154 L 832 174 L 848 151 Q 854 143 860 151 L 854 166 L 842 187 L 859 174 Q 865 171 867 178 L 863 190 L 850 210 Q 836 225 808 234 L 792 245 L 780 263 L 724 326 Q 750 332 791 322 L 792 305 Q 794 295 813 294 L 831 299 L 829 286 Q 812 272 809 251 L 804 242 L 803 224 Q 802 209 813 190 Q 823 178 854 176 Q 882 174 899 189 Q 914 205 911 225 L 909 248 Q 910 271 897 286 L 897 298 Q 925 292 950 299 Q 964 307 966 328 Q 992 329 1004 347 Q 1014 360 1013 389 L 1012 431 Q 1007 481 989 538 L 984 550 Q 1048 562 1086 610 L 1124 650 Q 1163 692 1174 745 Q 1181 770 1172 792 Q 1181 800 1188 809 Q 1197 821 1185 835 L 1170 842 L 1182 900 L 1121 900 L 1104 865 L 1088 843 Q 1074 840 1077 825 L 1081 810 L 1070 773 L 1065 746 Q 1059 720 1034 707 L 1009 692 L 978 680 L 955 670 L 947 675 L 941 704 L 929 721 Q 921 731 915 726 L 908 735 Q 900 740 895 733 L 890 722 L 881 734 Q 875 739 870 729 L 869 720 Q 861 730 856 720 L 861 700 L 872 680 L 883 654 L 868 647 L 850 644 L 838 659 L 827 683 L 823 708 L 825 745 L 817 793 L 810 827 L 828 841 Q 837 855 826 867 L 812 875 L 807 900 Z";

export function RealityDevice() {
  const { t } = useLanguage(); const { playing } = useMotion(); const id = useId(); const maskId = `subject-${id}`;
  const viewport = useRef<HTMLDivElement>(null); const [entered, setEntered] = useState(false); const [interacted, setInteracted] = useState(false); const [buildComplete, setBuildComplete] = useState(false);
  const [reveal, setReveal] = useState(100); const [matte, setMatte] = useState(false);
  useEffect(() => {
    const element = viewport.current; if (!element || !playing || entered) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEntered(true); observer.disconnect(); }
    }, { threshold: .35 });
    observer.observe(element); return () => observer.disconnect();
  }, [playing, entered]);
  const state = matte ? 1 : reveal === 0 ? 0 : 2;
  const labels = [t("Source", "Opptak"), t("Matte", "Maske"), t("Final", "Ferdig")];
  const setPass = (pass: number) => { setInteracted(true); setMatte(pass === 1); setReveal(pass === 0 ? 0 : 100); };
  return <section className="reality-device" aria-labelledby={`reality-${id}`}>
    <div className="reality-heading"><div><span>35MM / VFX + Post</span><h2 id={`reality-${id}`}>{t("Beyond the lens.", "Mer enn opptak.")}</h2></div><Link className="text-link" href="/capabilities?service=vfx#capabilities">{t("Inside VFX + post", "Mer om VFX + post")}<Arrow diagonal /></Link></div>
    <div ref={viewport} className={`composition-viewport ${entered && playing && !interacted && !buildComplete ? "composition-entered" : ""}`} onAnimationEnd={event => { if (event.animationName === "frame-build") setBuildComplete(true); }} style={{ "--reveal": `${reveal}%`, "--line-visible": reveal > 0 && reveal < 100 ? 1 : 0 } as CSSProperties}>
      <svg width="0" height="0" aria-hidden="true"><defs><clipPath id={maskId} clipPathUnits="objectBoundingBox"><path d={subjectOutline} transform="scale(0.000625 0.0011111111)" /></clipPath></defs></svg>
      <div className="composition-scene"><Image src="/media/street-opening.webp" alt={t("Streetwear portrait, composited into a typographic campaign frame", "Gateportrett komponert inn i et typografisk kampanjebilde")} fill sizes="(max-width:700px) 223vw, 94vw" /></div>
      <div className={`composition-finished ${matte ? "is-matte" : ""}`} aria-hidden="true"><div className="composition-scene">
        <div className="composition-type"><span>MAKE</span><span>BELIEVE</span></div>
        <div className="composition-subject" style={{ clipPath: `url(#${maskId})` }}><Image src="/media/street-opening.webp" alt="" fill sizes="(max-width:700px) 223vw, 94vw" /></div>
        <div className="composition-stamp"><Image src="/brand/35mm.svg" alt="" width={105} height={34} /><span>Film + VFX<br />Composition study</span></div>
      </div></div>
      <div className="composition-cutline" aria-hidden="true"><span>↔</span></div>
      <span className="composition-view-label" aria-hidden="true">{matte ? t("Subject mask", "Motivmaske") : reveal === 0 ? t("Original frame", "Originalbilde") : reveal === 100 ? t("Final composition", "Ferdig komposisjon") : t("Source / final", "Opptak / ferdig")}</span>
      <label className="sr-only" htmlFor={`range-${id}`}>{t("Reveal the finished composition", "Vis den ferdige komposisjonen")}</label><input className="composition-range" id={`range-${id}`} type="range" min="0" max="100" value={reveal} aria-valuetext={`${reveal}% ${matte ? labels[1] : labels[2]}`} onChange={event => { setInteracted(true); setReveal(Number(event.target.value)); }} />
    </div>
    <div className="composition-toolbar"><div className="composition-tabs" role="group" aria-label={t("Compositing stages", "Komposisjonssteg")}>{labels.map((label, index) => <button key={label} type="button" aria-pressed={state === index} onClick={() => setPass(index)}><span>0{index + 1}</span>{label}</button>)}</div><p>{t("Drag across the image. Change the frame.", "Dra over bildet. Forandre uttrykket.")}</p></div>
    <p className="composite-disclosure">{t("Interactive website study, not a client production. Source: PNW Production / Pexels.", "Interaktiv nettsidestudie, ikke en kundeproduksjon. Kilde: PNW Production / Pexels.")}</p>
  </section>;
}

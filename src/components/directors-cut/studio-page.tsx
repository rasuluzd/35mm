"use client";

import Image from "next/image";
import Link from "next/link";
import type { MediaAsset } from "@/lib/projects";
import { services } from "@/lib/services";
import { studioPeople, type Person } from "@/lib/studio";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { SiteArrow, SiteFrame } from "./site-content";
import "./studio-page.css";

// The studio's own mark in brushed metal, an 8 s orbit that loops without a jump. The whole logo stays in frame at every size.
const logo: MediaAsset = { src: "/media/cgi-cases/logo-metal.mp4", mobileSrc: "/media/cgi-cases/logo-metal-720.mp4", poster: "/media/cgi-cases/logo-metal.webp", mobilePoster: "/media/cgi-cases/logo-metal-720.webp",
  aspectRatio: "4 / 5", position: "50% 42%", mobilePosition: "50% 30%", alt: "", status: "final" };

const initials = (name: string) => name.split(/\s+/).map(part => part[0]).join("");

/** One of the people behind the studio: the portrait when it is in place, the initials until then. */
function Portrait({ person }: { person: Person }) {
  const { locale } = useLanguage();
  return <li className="st-person">
    <div className="st-portrait">
      {person.photo ? <Image src={person.photo} alt={person.name} fill sizes="(max-width: 699px) 42vw, 30vw" /> : <span className="st-initials" aria-hidden="true">{initials(person.name)}</span>}
    </div>
    <div className="st-person-text"><p className="st-name">{person.name}</p>{person.role && <p className="st-role">{person.role[locale]}</p>}</div>
  </li>;
}

/** The studio page shows no film of its own: the 35MM mark in 3D, and the people behind 35MM. */
export function StudioPage() {
  const { locale, t } = useLanguage();
  const make = [...services.map(service => ({ href: `/services/${service.slug}`, title: service.short[locale] })), { href: "/services/3d-modellering", title: t("3D and CGI", "3D og CGI") }];
  return <SiteFrame className="st-page">
    <header className="st-head">
      <h1>Studio</h1>
      <p className="st-lead">{t("A film and VFX studio. Commercials, social content and 3D for businesses in every industry.", "Et film- og VFX-studio. Reklamefilm, innhold til sosiale medier og 3D for bedrifter i alle bransjer.")}</p>
    </header>
    <div className="st-reel" aria-hidden="true"><MotionMedia media={logo} priority className="st-reel-media" sizes="(max-width: 699px) 100vw, 92vw" /></div>
    <section className="st-people" aria-labelledby="st-people-title">
      <h2 id="st-people-title">{t("The people behind 35MM", "Folka bak 35MM")}</h2>
      <ul className="st-cast">{studioPeople.map(person => <Portrait key={person.name} person={person} />)}</ul>
    </section>
    <section className="st-make" aria-labelledby="st-make-title">
      <h2 id="st-make-title">{t("What we make", "Det vi lager")}</h2>
      <ul>{make.map(item => <li key={item.href}><Link href={item.href}>{item.title}<SiteArrow /></Link></li>)}</ul>
    </section>
  </SiteFrame>;
}

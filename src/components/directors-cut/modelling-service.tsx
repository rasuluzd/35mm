"use client";

import Link from "next/link";
import { useLanguage } from "../language-provider";
import { KlippetModel } from "./klippet-model";
import { SiteFrame } from "./site-content";
import "./modelling-service.css";

export function ModellingService() {
  const { t } = useLanguage();
  const scope = [
    { title: t("Modelling", "Modellering"), copy: t("Shape and geometry built in Blender.", "Form og geometri bygget i Blender.") },
    { title: t("Materials", "Materialer"), copy: t("Surfaces, colour and reflections.", "Overflater, farger og refleksjoner.") },
    { title: t("Lighting", "Lyssetting"), copy: t("Light, shadow and the composition of the scene.", "Lys, skygge og komposisjonen i scenen.") },
    { title: t("Animation", "Animasjon"), copy: t("Movement, camera and timing.", "Bevegelse, kamera og timing.") },
  ];

  return <SiteFrame className="ss-service-page ss-modelling-page" type="3D modelling" action={t("Discuss a 3D project", "Snakk om et 3D-prosjekt")}>
    <header className="ss-page-heading ss-service-heading">
      <Link className="ss-back" href="/services">{t("All services", "Alle tjenester")}</Link>
      <h1>{t("3D modelling", "3D-modellering")}</h1>
      <p className="ss-lead">{t("3D modelling in Blender, materials, lighting and animation.", "3D-modellering i Blender, materialer, lyssetting og animasjon.")}</p>
    </header>

    <figure className="ss-modelling-study">
      <div className="ss-modelling-stage"><KlippetModel /></div>
      <figcaption>{t("A form study of our own logo.", "En formstudie av vår egen logo.")}</figcaption>
    </figure>

    <section className="ss-modelling-scope" aria-label={t("3D services", "3D-tjenester")}>
      {scope.map(item => <div key={item.title}><h2>{item.title}</h2><p>{item.copy}</p></div>)}
    </section>

    <aside className="ss-related-services">
      <h2>{t("More from 35mm", "Mer fra 35mm")}</h2>
      <nav className="ss-slash-nav" aria-label={t("Other services", "Andre tjenester")}>
        <Link href="/services/film">{t("Film", "Film")}</Link>
        <Link href="/services/kampanje">{t("Campaign", "Kampanje")}</Link>
        <Link href="/services/sosialt">{t("Social", "Sosialt")}</Link>
      </nav>
    </aside>
  </SiteFrame>;
}

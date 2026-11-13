"use client";
import { originalFilm } from "@/lib/original-films";
import { GuangzhouSheet } from "./guangzhou-sheet";
import { JonkWall } from "./jonk-wall";
import { PairCampaign } from "./pair-campaign";
import { ProjectFilm } from "./project-film";
// A project may have a page of its own; every other film gets the shared film page.
export function ProjectExperience({ id }: { id: string }) {
  if (id === "pakken") return <PairCampaign />;
  if (id === "guangzhou") return <GuangzhouSheet />;
  return originalFilm(id).wall ? <JonkWall /> : <ProjectFilm id={id} />;
}

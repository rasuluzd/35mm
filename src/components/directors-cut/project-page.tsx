"use client";
import { originalFilm } from "@/lib/original-films";
import { JonkWall } from "./jonk-wall";
import { ProjectFilm } from "./project-film";
export function ProjectExperience({ id }: { id: string }) { return originalFilm(id).wall ? <JonkWall /> : <ProjectFilm id={id} />; }

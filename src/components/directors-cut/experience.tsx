"use client";
import { DirectorsShell } from "./shared";
import { Frame, Formats } from "./frame-formats";
import { ContactSheet, TitleSequence } from "./contact-titles";
import { Exposure, Projection } from "./optical-projection";
import { Anslag } from "./second-cut";
import { Utsnitt, Dybde } from "./focused-cuts";

export type Concept = "ramme" | "lysrom" | "kontaktark" | "fortekst" | "projeksjon" | "flater" | "utsnitt" | "anslag" | "dybde";
const concepts = { ramme: ["frame", Frame], lysrom: ["exposure", Exposure], kontaktark: ["contact-sheet", ContactSheet], fortekst: ["title-sequence", TitleSequence], projeksjon: ["projection", Projection], flater: ["formats", Formats], utsnitt: ["second fc-cut fc-utsnitt", Utsnitt], anslag: ["second sc-anslag", Anslag], dybde: ["second fc-cut fc-dybde", Dybde] } as const;
export function DirectorsExperience({ concept = "ramme" }: { concept?: Concept }) { const [name, Component] = concepts[concept]; return <DirectorsShell concept={name}><Component /></DirectorsShell>; }

"use client";

import { useSearchParams } from "next/navigation";
import { BildefeltExperience } from "./bildefelt";
import { NavigationStudy, type NavigationVariant } from "./navigation";
export { NavigationStudy, type NavigationVariant } from "./navigation";

export function NavigationLab({ initial }: { initial: NavigationVariant }) {
  const requested = useSearchParams().get("variant");
  const variant: NavigationVariant = requested === "splitt" || requested === "lysrom" || requested === "sekvens" ? requested : initial;
  function choose(value: NavigationVariant) { const url = new URL(location.href); url.searchParams.set("variant", value); window.history.replaceState(null, "", url); }
  return <BildefeltExperience navigation={<NavigationStudy variant={variant} setVariant={choose} />} />;
}

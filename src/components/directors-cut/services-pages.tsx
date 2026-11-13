"use client";

import type { Service } from "@/lib/services";
import { CampaignService } from "./service-campaign";
import { FilmService } from "./service-film";
import { SocialService } from "./service-social";

// Each service has a page of its own design (service-film, service-campaign, service-social; 3D is cgi-page).
// They share only the parts in service-kit.
export function ServicePage({ service }: { service: Service }) {
  if (service.slug === "film") return <FilmService service={service} />;
  if (service.slug === "kampanje") return <CampaignService service={service} />;
  return <SocialService service={service} />;
}

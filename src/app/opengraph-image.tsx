import { socialImage } from "@/lib/social-image";
import { getLanguage } from "@/lib/server-language";
export const alt = "35MM — Film- og VFX-studio / Film and VFX studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function Image() { return socialImage(undefined, await getLanguage()); }

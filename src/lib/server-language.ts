import "server-only";
import { cookies } from "next/headers";
import { LANGUAGE_COOKIE, type Locale } from "./language";

export async function getLanguage(): Promise<Locale> {
  return (await cookies()).get(LANGUAGE_COOKIE)?.value === "en" ? "en" : "nb";
}

import { permanentRedirect } from "next/navigation";
export default async function Capabilities({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
 const { service } = await searchParams;
 permanentRedirect(service === "film" ? "/services/film" : service === "campaign" ? "/services/kampanje" : "/services");
}

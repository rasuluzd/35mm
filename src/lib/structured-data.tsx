import type { Locale } from "./language";
import { siteDescription } from "./language";
import { services } from "./services";
import { company, contactEmail, contactPhone, siteUrl } from "./site";
import { studioPeople } from "./studio";
import { workPath } from "./work-paths";

// schema.org descriptions of the studio for search engines and AI answers. Everything here is already on the
// site: company register details, contact, people and services. Nothing names a client or a result.
const url = (path: string) => new URL(path, siteUrl).href;
const organizationId = url("/#organization");
const websiteId = url("/#website");
const phone = contactPhone.startsWith("+") ? contactPhone : `+47 ${contactPhone}`;
const threeD = { slug: "3d-modellering", title: { nb: "3D og CGI", en: "3D and CGI" }, summary: { nb: "Produkter, logoer og miljøer i 3D.", en: "Products, logos and sets in 3D." } };

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function siteGraph(locale: Locale) {
  const offered = [...services.map(service => ({ path: `/services/${service.slug}`, name: service.title[locale], description: service.summary[locale] })),
    { path: `/services/${threeD.slug}`, name: threeD.title[locale], description: threeD.summary[locale] }];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService", "@id": organizationId,
        name: "35MM", alternateName: ["Trettifem", "35MM Studio", "trettifem.no"], legalName: company.name,
        description: siteDescription[locale], url: siteUrl, logo: url("/brand/35mm.svg"), image: url("/opengraph-image"),
        email: contactEmail, telephone: phone, taxID: company.orgNumber.replace(/\D/g, ""), vatID: `NO${company.orgNumber.replace(/\D/g, "")}MVA`,
        address: { "@type": "PostalAddress", streetAddress: company.street, postalCode: company.postalCode, addressLocality: company.city, addressCountry: "NO" },
        areaServed: [{ "@type": "City", name: "Oslo" }, { "@type": "Country", name: "Norway" }],
        contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: phone, email: contactEmail, availableLanguage: ["Norwegian", "English"] },
        employee: studioPeople.map(person => ({ "@type": "Person", name: person.name })),
        knowsAbout: locale === "nb"
          ? ["Reklamefilm", "Filmproduksjon", "Videoproduksjon", "VFX", "3D-animasjon", "CGI", "Kampanjefilm", "Produktfilm", "Innhold til sosiale medier"]
          : ["Commercials", "Film production", "Video production", "VFX", "3D animation", "CGI", "Campaign films", "Product films", "Social media content"],
        hasOfferCatalog: { "@type": "OfferCatalog", name: locale === "nb" ? "Tjenester" : "Services", itemListElement: offered.map(service => ({
          "@type": "Offer", itemOffered: { "@type": "Service", name: service.name, description: service.description, url: url(service.path), provider: { "@id": organizationId } },
        })) },
        parentOrganization: { "@type": "Organization", name: "Syntax" },
      },
      { "@type": "WebSite", "@id": websiteId, url: siteUrl, name: "35MM", alternateName: "Trettifem", inLanguage: locale === "nb" ? "nb-NO" : "en-GB", publisher: { "@id": organizationId } },
    ],
  };
}

/** Home › … › this page, for the breadcrumb line in search results. */
export function breadcrumbs(trail: { name: string; path: string }[], locale: Locale) {
  return { "@type": "BreadcrumbList", itemListElement: [{ name: locale === "nb" ? "Forside" : "Home", path: "/" }, ...trail].map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: url(item.path) })) };
}

export function servicePageData(service: { slug: string; name: string; description: string }, locale: Locale) {
  const path = `/services/${service.slug}`;
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "Service", "@id": url(`${path}#service`), name: service.name, serviceType: service.name, description: service.description, url: url(path), provider: { "@id": organizationId }, areaServed: { "@type": "Country", name: "Norway" }, inLanguage: locale === "nb" ? "nb-NO" : "en-GB" },
    breadcrumbs([{ name: locale === "nb" ? "Tjenester" : "Services", path: "/services" }, { name: service.name, path }], locale),
  ] };
}

export function workPageData(work: { slug: string; title: string; description: string; image: string; year?: number; genre?: string }, locale: Locale) {
  const path = workPath(work.slug);
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "CreativeWork", "@id": url(`${path}#work`), name: work.title, description: work.description, url: url(path), image: url(work.image),
      creator: { "@id": organizationId }, ...(work.year ? { dateCreated: String(work.year) } : {}), ...(work.genre ? { genre: work.genre } : {}),
      inLanguage: locale === "nb" ? "nb-NO" : "en-GB" },
    breadcrumbs([{ name: locale === "nb" ? "Arbeid" : "Work", path: "/work" }, { name: work.title, path }], locale),
  ] };
}

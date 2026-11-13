// Where a work lives on the site. Ids are working names (files, the player's ?film=); a project whose public name
// differs gets its own slug here, and next.config.ts redirects the old address.
// PUMA's page is the campaign, "Everybody wants a pair"; the film inside it is still called Pakken.
const slugs: Record<string, string> = { pakken: "everybody-wants-a-pair" };

export const workSlug = (id: string) => slugs[id] ?? id;
export const workPath = (id: string) => `/work/${workSlug(id)}`;
/** The work a slug stands for, or the slug itself when it is already an id. */
export const workId = (slug: string) => Object.keys(slugs).find(id => slugs[id] === slug) ?? slug;
/** Old addresses and where they went: [from, to]. */
export const movedWork = Object.entries(slugs).map(([id, slug]) => [`/work/${id}`, `/work/${slug}`] as const);

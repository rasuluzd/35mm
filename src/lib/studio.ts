import type { Copy } from "./services";

/**
 * The people behind 35MM, in the owner's order. A portrait is a 4:5 picture in public/media/studio/
 * (for example photo: "/media/studio/rasul-uzdijev.jpg"); until one is set, the card shows the initials.
 * Roles are left out until the owner supplies them.
 */
export type Person = { name: string; photo?: string; role?: Copy };
export const studioPeople: Person[] = [
  { name: "Khamzat Dudaev" },
  { name: "Rasul Uzdijev" },
  { name: "Gunder Rollufson" },
];

/** "A, B and C" in the page's language. */
export function peopleList(and: string) {
  const names = studioPeople.map(person => person.name);
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} ${and} ${names.at(-1)}`;
}

export const startingPoints = {
  idea: { nb: "En idé eller et behov", en: "An idea or a need" },
  brief: { nb: "Et konsept eller en brief", en: "A concept or a brief" },
  footage: { nb: "Opptak å jobbe videre med", en: "Footage to work with" },
} as const;
export type StartingPoint = keyof typeof startingPoints;
export function isStartingPoint(value: unknown): value is StartingPoint {
  return typeof value === "string" && Object.hasOwn(startingPoints, value);
}

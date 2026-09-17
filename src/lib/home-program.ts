// These are placements, not claims that separate edits belong to one campaign.
export const homeProgram = {
  utsnitt: {
    opening: ["reel"], feature: ["ilden"], release: ["the-team", "megamo"],
    detail: ["jewels"], short: ["texyy", "brodre"], voice: ["solstreif", "spillervinne"], studio: ["passages"],
  },
  dybde: {
    opening: ["ilden"], feature: ["the-team"],
    release: [], short: ["texyy"], voice: [], studio: [],
  },
} as const;
export const homeDirectory = ["the-team", "texyy", "solstreif", "ilden", "jewels", "megamo", "spillervinne", "brodre", "pauserommet", "darlig-taper", "hoang", "oslo", "tokyo", "lokern", "passages"] as const;

// Public website placements. Archive and project detail are deliberate discovery routes.
export const sitePlacements = {
  "/": ["ilden", "the-team", "texyy"],
  "/services": [],
  "/services/film": ["pauserommet", "spillervinne"],
  "/services/kampanje": ["megamo", "jewels"],
  "/services/sosialt": ["texyy", "brodre"],
  "/studio": [],
  "/contact": [],
} as const;

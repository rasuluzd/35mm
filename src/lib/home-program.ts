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

// Meaningful nonhero work placements, in reading order, including service stills.
// The approved selection reel, a project's own detail stills and related-work links
// are separate presentation roles, not additional principal placements here.
export const sitePlacements = {
  // The films programme, then the services board. The CGI study builds on a Pauserommet plate; it is a study, not a placement.
  "/": ["pauserommet", "megamo", "hoang", "spillervinne", "jewels", "texyy"],
  "/services": ["pauserommet", "megamo", "texyy"],
  "/services/film": ["pauserommet", "spillervinne"],
  "/services/kampanje": ["megamo", "jewels"],
  "/services/sosialt": ["texyy", "brodre"],
  "/services/3d-modellering": [],
  "/studio": ["hoang"],
  "/contact": [],
} as const;

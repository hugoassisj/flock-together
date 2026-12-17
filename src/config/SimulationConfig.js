export const AGENT_DEFAULTS = {
  MAX_VELOCITY: 9,
  MIN_VELOCITY: 2,
  MAX_FORCE: 0.15,

  ALIGNMENT_WEIGHT: 0.65,
  COHESION_WEIGHT: 0.35,
  SEPARATION_WEIGHT: 3.2,

  ALIGNMENT_RADIUS: 120,
  COHESION_RADIUS: 120,
  SEPARATION_RADIUS: 50,

  FIELD_OF_VIEW: 180,
};

export const INITIAL_AGENT_COUNT = 150;

export const WRAP_MARGIN = 30;

export const QUADTREE = {
  CAPACITY: 8,
  MAX_DEPTH: 8,
};

export const FIELD_TYPES = {
  obstacle: { direction: -1, radius: 200, softening: 0 },
  goal: { direction: 1, radius: 1200, softening: 500 },
};

export const THEMES = {
  dark: {
    headings: ["#f0a020", "#f0e442", "#56b4e9", "#df8fbc"],
    alignment: "#56b4e9",
    cohesion: "#1fc498",
    separation: "#f07b2e",
    obstacle: "#f07b2e",
    goal: "#1fc498",
    overlay: "#a1a1aa",
    onField: "#09090b",
  },
  light: {
    headings: ["#b35c00", "#7d6b00", "#0072b2", "#a83f7f"],
    alignment: "#0072b2",
    cohesion: "#007a59",
    separation: "#c04f00",
    obstacle: "#c04f00",
    goal: "#007a59",
    overlay: "#71717a",
    onField: "#ffffff",
  },
};

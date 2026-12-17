export const BODY_LENGTH = 11;

export const AGENT_DEFAULTS = {
  MAX_VELOCITY: 2.5,
  MIN_VELOCITY: 1.5,
  MAX_FORCE: 0.1,

  ALIGNMENT_WEIGHT: 0.3,
  COHESION_WEIGHT: 0.5,
  SEPARATION_WEIGHT: 5,

  ALIGNMENT_RADIUS: 24,
  COHESION_RADIUS: 40,
  SEPARATION_RADIUS: 18,

  FIELD_OF_VIEW: 270,
};

export const INITIAL_AGENTS = {
  MAX: 850,
  PIXELS_PER_AGENT: 1100,
};

export const FLOCK = {
  MIN_SIZE: 5,
  MAX_GAP: 24,
};

export const WRAP_MARGIN = 30;

export const QUADTREE = {
  CAPACITY: 8,
  MAX_DEPTH: 8,
};

export const FIELD_TYPES = {
  obstacle: {
    radius: 160,
    pull: (strength, closeness) => -0.003 * strength * closeness,
  },
  goal: {
    radius: 300,
    pull: (strength, closeness) => 0.0016 * strength * closeness * (1 - closeness),
  },
};

export const THEMES = {
  dark: {
    flocks: [
      "#35b2fc",
      "#e31705",
      "#adfe34",
      "#9a35d2",
      "#efa970",
      "#168f70",
      "#7ef8fe",
      "#ff4fb2",
    ],
    alignment: "#56b4e9",
    cohesion: "#1fc498",
    separation: "#f07b2e",
    obstacle: "#f07b2e",
    goal: "#1fc498",
    overlay: "#a1a1aa",
    onField: "#09090b",
  },
  light: {
    flocks: [
      "#498cd5",
      "#ea2413",
      "#7b0b85",
      "#04844d",
      "#ef41aa",
      "#0332c7",
      "#852a0f",
      "#844bee",
    ],
    alignment: "#0072b2",
    cohesion: "#007a59",
    separation: "#c04f00",
    obstacle: "#c04f00",
    goal: "#007a59",
    overlay: "#71717a",
    onField: "#ffffff",
  },
};

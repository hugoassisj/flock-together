import { THEMES } from "../config/SimulationConfig.js";

const STORAGE_KEY = "theme";
const root = document.documentElement;

export const currentTheme = () => THEMES[root.dataset.theme];

export function toggleTheme() {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  applyRuleColors();
  try {
    localStorage.setItem(STORAGE_KEY, root.dataset.theme);
  } catch (error) {
    console.warn("The theme choice could not be saved.", error);
  }
}

export function applyRuleColors() {
  for (const rule of ["alignment", "cohesion", "separation"]) {
    root.style.setProperty(`--${rule}`, currentTheme()[rule]);
  }
}

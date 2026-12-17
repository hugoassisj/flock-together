import { AGENT_DEFAULTS } from "../config/SimulationConfig.js";
import { FieldList } from "../ui/FieldList.js";
import { StatsCard } from "../ui/StatsCard.js";
import { applyRuleColors, currentTheme, toggleTheme } from "../ui/theme.js";

const TOOL_KEYS = { a: "agent", q: "obstacle", w: "goal" };
const MESSAGES = {
  empty: "No boids yet. Click anywhere or add some from the panel.",
  paused: "Paused",
};

const byId = (id) => document.getElementById(id);

export class UIController {
  #simulation;
  #canvas;
  #fieldList;
  #stats = new StatsCard(byId("stats"));
  #settingSliders = [...document.querySelectorAll("[data-setting]")];
  #hoveredField;

  constructor(simulation, canvas) {
    this.#simulation = simulation;
    this.#canvas = canvas;
    this.#fieldList = new FieldList(byId("fields"), {
      onRemove: (field) => this.#removeFromList(field),
    });

    this.#bindSettings();
    this.#bindButtons();
    this.#bindCanvas();
    this.#bindKeyboard();
    applyRuleColors();

    if (matchMedia("(max-width: 40rem)").matches) this.#toggleControls();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) this.#togglePause();
  }

  get view() {
    return {
      theme: currentTheme(),
      showPerception: byId("show-perception").checked,
      showQuadtree: byId("show-quadtree").checked,
      highlightedField: this.#fieldList.highlightedField ?? this.#hoveredField,
    };
  }

  render(readings) {
    this.#stats.render(this.#simulation, readings);
    this.#fieldList.render(this.#simulation.fields);
    this.#renderStatus();
  }

  #renderStatus() {
    const { agents, isPaused } = this.#simulation;
    const state = (agents.length === 0 && "empty") || (isPaused && "paused");
    const message = state ? MESSAGES[state] : "";
    const status = byId("status");
    if (status.textContent === message) return;
    status.textContent = message;
    status.dataset.state = state || "";
    status.hidden = !state;
  }

  #bindSettings() {
    for (const slider of this.#settingSliders) {
      slider.addEventListener("input", () => {
        this.#simulation.settings[slider.dataset.setting] = slider.value;
      });
    }
    this.#resetSettings();
  }

  #bindButtons() {
    const actions = {
      pause: () => this.#togglePause(),
      theme: toggleTheme,
      collapse: () => this.#toggleControls(),
      place: () => this.#placeAtCenter(),
      populate: () => this.#simulation.scatterAgents(byId("count").value),
      reset: () => this.#resetSettings(),
      clear: () => this.#simulation.clear(),
    };
    for (const [id, action] of Object.entries(actions)) byId(id).addEventListener("click", action);
  }

  #bindCanvas() {
    const pointOf = ({ clientX, clientY }) => ({ x: clientX, y: clientY });

    this.#canvas.addEventListener("click", (event) => this.#useToolAt(pointOf(event)));
    this.#canvas.addEventListener("pointermove", (event) => {
      this.#hoveredField = this.#simulation.fieldAt(pointOf(event));
      this.#canvas.style.cursor = this.#hoveredField ? "pointer" : "crosshair";
    });
  }

  #bindKeyboard() {
    addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;

      const tool = TOOL_KEYS[event.key.toLowerCase()];
      if (tool) document.querySelector(`[name=tool][value=${tool}]`).checked = true;

      const isOnControl = event.target.closest("button, input, summary");
      if (event.key === " " && !isOnControl) this.#togglePause();
    });
  }

  #useToolAt(point) {
    const field = this.#simulation.fieldAt(point);
    if (field) {
      this.#simulation.removeField(field);
      this.#hoveredField = undefined;
    } else {
      this.#place(point);
    }
  }

  #placeAtCenter() {
    const { width, height } = this.#simulation.world;
    this.#place({ x: width / 2, y: height / 2 });
  }

  #place(point) {
    const tool = document.querySelector("[name=tool]:checked").value;
    if (tool === "agent") this.#simulation.addAgent(point);
    else this.#simulation.addField(tool, point, byId("strength").value);
  }

  #removeFromList(field) {
    this.#simulation.removeField(field);
    this.#fieldList.render(this.#simulation.fields);
    (byId("fields").querySelector("button") ?? byId("place")).focus();
  }

  #resetSettings() {
    Object.assign(this.#simulation.settings, AGENT_DEFAULTS);
    for (const slider of this.#settingSliders) {
      slider.value = AGENT_DEFAULTS[slider.dataset.setting];
    }
  }

  #togglePause() {
    const isPaused = !this.#simulation.isPaused;
    this.#simulation.isPaused = isPaused;
    document.body.classList.toggle("paused", isPaused);
    const action = isPaused ? "Resume" : "Pause";
    byId("pause").ariaLabel = action;
    byId("pause").title = `${action} (Space)`;
  }

  #toggleControls() {
    const controls = byId("controls");
    controls.hidden = !controls.hidden;
    byId("collapse").ariaExpanded = String(!controls.hidden);
  }
}

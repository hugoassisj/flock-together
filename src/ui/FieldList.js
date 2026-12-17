import { createIcon } from "./icons.js";

const APPEARANCE = {
  goal: { name: "Goal", icon: "Target" },
  obstacle: { name: "Obstacle", icon: "OctagonX" },
};

export class FieldList {
  #element;
  #onRemove;
  #fields;

  constructor(element, { onRemove }) {
    this.#element = element;
    this.#onRemove = onRemove;
    this.highlightedField = null;
  }

  render(fields) {
    if (fields === this.#fields) return;
    this.#fields = fields;
    this.highlightedField = null;
    this.#element.replaceChildren(...fields.map((field) => this.#createRow(field)));
  }

  #createRow(field) {
    const { name, icon } = APPEARANCE[field.type];
    const row = document.createElement("li");
    const strength = document.createElement("span");
    const remove = document.createElement("button");

    row.className = field.type;
    strength.textContent = `strength ${field.strength}`;
    remove.type = "button";
    remove.className = "icon";
    remove.title = `Remove this ${field.type}`;
    remove.ariaLabel = `Remove ${field.type}, strength ${field.strength}`;
    remove.append(createIcon("X"));
    remove.addEventListener("click", () => this.#onRemove(field));
    row.append(createIcon(icon), name, strength, remove);

    for (const event of ["pointerenter", "focusin"]) {
      row.addEventListener(event, () => {
        this.highlightedField = field;
      });
    }
    for (const event of ["pointerleave", "focusout"]) {
      row.addEventListener(event, () => {
        this.highlightedField = null;
      });
    }
    return row;
  }
}

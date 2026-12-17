import { createIcon } from "./icons.js";

const GAP = 8;

export class InfoHint extends HTMLElement {
  #button = document.createElement("button");
  #tooltip = document.createElement("div");

  connectedCallback() {
    const { about, text } = this.dataset;
    const id = `hint-${about.toLowerCase().replaceAll(" ", "-")}`;

    this.#button.type = "button";
    this.#button.ariaLabel = `About ${about.toLowerCase()}`;
    this.#button.setAttribute("aria-describedby", id);
    this.#button.replaceChildren(createIcon("Info"));

    this.#tooltip.id = id;
    this.#tooltip.role = "tooltip";
    this.#tooltip.popover = "auto";
    this.#tooltip.textContent = text;

    this.replaceChildren(this.#button, this.#tooltip);
    for (const event of ["pointerenter", "focus", "click"]) {
      this.#button.addEventListener(event, () => this.#show());
    }
    for (const event of ["pointerleave", "blur"]) {
      this.#button.addEventListener(event, () => this.#tooltip.togglePopover(false));
    }
  }

  #show() {
    this.#tooltip.togglePopover(true);
    const anchor = this.#button.getBoundingClientRect();
    const { width, height } = this.#tooltip.getBoundingClientRect();
    const fitsBeside = anchor.right + GAP + width + GAP <= innerWidth;
    const left = fitsBeside ? anchor.right + GAP : innerWidth - width - GAP;
    const top = fitsBeside ? anchor.top - GAP : anchor.top - height - GAP;
    this.#tooltip.style.left = `${left}px`;
    this.#tooltip.style.top = `${Math.min(Math.max(top, GAP), innerHeight - height - GAP)}px`;
  }
}

customElements.define("info-hint", InfoHint);

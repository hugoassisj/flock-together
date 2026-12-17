import "./InfoHint.js";

export class SliderField extends HTMLElement {
  #input = document.createElement("input");
  #output = document.createElement("output");

  connectedCallback() {
    const { label, hint, min, max, step = "1", value = min } = this.dataset;
    const id = `${label.toLowerCase().replaceAll(" ", "-")}-slider`;

    Object.assign(this.#input, { type: "range", id, min, max, step });
    this.#input.addEventListener("input", () => this.#showValue());
    this.#output.htmlFor = id;

    const name = document.createElement("label");
    name.htmlFor = id;
    name.textContent = label;

    this.replaceChildren(name, this.#output, this.#input);
    if (hint) name.after(createHint(label, hint));
    this.value = value;
  }

  get value() {
    return this.#input.valueAsNumber;
  }

  set value(value) {
    this.#input.value = value;
    this.#showValue();
  }

  #showValue() {
    const { min, max, step } = this.#input;
    const decimals = step.split(".")[1]?.length ?? 0;
    const progress = (this.value - min) / (max - min);
    this.#output.textContent = this.value.toFixed(decimals) + (this.dataset.unit ?? "");
    this.#input.style.setProperty("--progress", `${progress * 100}%`);
  }
}

function createHint(about, text) {
  const hint = document.createElement("info-hint");
  Object.assign(hint.dataset, { about, text });
  return hint;
}

customElements.define("slider-field", SliderField);

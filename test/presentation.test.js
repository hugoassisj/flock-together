import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { benchmarkTable } from "../scripts/benchmark.js";
import { fieldsTable, rulesTable } from "../scripts/experiment.js";
import { readReport, readResults } from "../scripts/report.js";
import { THEMES } from "../src/config/SimulationConfig.js";

const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

function cssColor(theme, name) {
  const block = css.split(theme === "light" ? ":root {" : '[data-theme="dark"] {')[1].split("}")[0];
  return block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

for (const [theme, colors] of Object.entries(THEMES)) {
  test(`${theme} canvas colors reach the 3:1 contrast WCAG asks of graphics`, () => {
    const { onField, flocks, ...named } = colors;
    for (const color of [...flocks, ...Object.values(named)]) {
      assert.ok(contrast(color, cssColor(theme, "background")) >= 3, color);
    }
    assert.ok(contrast(onField, named.obstacle) >= 3);
  });

  test(`${theme} text reaches the 4.5:1 contrast WCAG asks of text`, () => {
    const pairs = [
      ["foreground", "background"],
      ["muted-foreground", "background"],
      ["muted-foreground", "muted"],
      ["primary-foreground", "primary"],
      ["paused-foreground", "paused"],
      ["destructive", "destructive-muted"],
    ];
    for (const [text, surface] of pairs) {
      assert.ok(contrast(cssColor(theme, text), cssColor(theme, surface)) >= 4.5, text);
    }
  });
}

test("the results page shows the saved results", () => {
  const report = readReport();
  assert.ok(report.includes(rulesTable(readResults("rules"))));
  assert.ok(report.includes(fieldsTable(readResults("fields"))));
  assert.ok(report.includes(benchmarkTable(readResults("benchmark"))));
});

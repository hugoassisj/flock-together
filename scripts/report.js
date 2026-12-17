import { readFileSync, writeFileSync } from "node:fs";

const REPORT = new URL("../results/README.md", import.meta.url);
const resultsFile = (name) => new URL(`../results/${name}.json`, import.meta.url);

export const readReport = () => readFileSync(REPORT, "utf8");
export const readResults = (name) => JSON.parse(readFileSync(resultsFile(name), "utf8"));

export function publish(name, results, table) {
  writeFileSync(resultsFile(name), `${JSON.stringify(results, null, 2)}\n`);
  const block = new RegExp(`(<!-- ${name}:start -->\n)[^]*(<!-- ${name}:end -->)`);
  writeFileSync(
    REPORT,
    readReport().replace(block, (_, start, end) => `${start}${table}\n${end}`),
  );
  console.log(table);
}

export function markdownTable(header, rows) {
  const line = (cells) => `| ${cells.join(" | ")} |`;
  const alignment = header.map((_, column) => (column === 0 ? "---" : "---:"));
  return [header, alignment, ...rows].map(line).join("\n");
}

export const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

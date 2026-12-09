import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "github-pages-output");
const assets = [
  ["blueprint-summit.svg", "blueprint-summit.svg"],
  ["the-rise-blueprint-logo.png", "the-rise-blueprint-logo.png"],
  ["Holographic Growth Chart Tablet.png", "growth-chart.png"],
];

fs.mkdirSync(path.join(output, "assets"), { recursive: true });

for (const file of ["index.html", "styles.css"]) {
  fs.copyFileSync(path.join(root, "docs", file), path.join(output, file));
}

for (const [source, destination] of assets) {
  fs.copyFileSync(
    path.join(root, "public", source),
    path.join(output, "assets", destination),
  );
}

fs.writeFileSync(path.join(output, ".nojekyll"), "");

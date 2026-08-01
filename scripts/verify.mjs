import { access, readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = path.join(projectRoot, "client");
const errors = [];

async function listFiles(root, current = root) {
  const entries = await readdir(current, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(current, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(root, fullPath));
    else files.push(path.relative(root, fullPath).split(path.sep).join("/"));
  }
  return files.sort();
}

const requiredFiles = [
  "index.html",
  "src/game.js",
  "styles/game.css",
  "config/assets.json"
];

const productFiles = await listFiles(projectRoot);
const clientFiles = await listFiles(clientRoot);
const index = await readFile(path.join(clientRoot, "index.html"), "utf8");
const game = await readFile(path.join(clientRoot, "src", "game.js"), "utf8");
const styles = await readFile(path.join(clientRoot, "styles", "game.css"), "utf8");
const manifest = JSON.parse(await readFile(path.join(clientRoot, "config", "assets.json"), "utf8"));
const referencedAssets = new Set(Object.values(manifest).map((value) => value.slice(2)));
for (const match of index.matchAll(/\.\/assets\/[^"']+/g)) referencedAssets.add(match[0].slice(2));
for (const match of styles.matchAll(/\.\.\/assets\/[^"')]+/g)) referencedAssets.add(match[0].slice(3));

for (const file of requiredFiles) {
  if (!clientFiles.includes(file)) errors.push(`Missing formal client file: ${file}`);
}

if (productFiles.some((file) => file.toLowerCase().includes("archive"))) errors.push("Archived material found in the formal product");
if (!index.includes("<title>Fish Drop | GD Games</title>")) errors.push("Formal product title is missing");
if (!index.includes('width="720" height="1280"')) errors.push("The 720 x 1280 portrait canvas is missing");
if (!index.includes("viewport-fit=cover")) errors.push("Safe-area viewport coverage is missing");
if (!index.includes('type="module" src="./src/game.js"')) errors.push("Formal game module is missing");
if (!styles.includes("touch-action: none")) errors.push("Touch-like canvas input protection is missing");
if (!styles.includes('html[data-stage-fit="cover"]') || !styles.includes("--stage-safe-left")) errors.push("Portrait cover and safe-zone styles are missing");
if (!game.includes('addEventListener("pointerdown"')) errors.push("Pointer input is missing");
if (!game.includes('addEventListener("visibilitychange"')) errors.push("Background interruption handling is missing");
if (!game.includes("window.visualViewport") || !game.includes("usePortraitCover") || !game.includes("syncOrientationGate")) errors.push("Responsive portrait viewport handling is missing");
if (/fillRect|strokeRect|beginPath|\.arc\(|\.ellipse\(|\.lineTo\(|\.quadraticCurveTo\(/.test(game)) errors.push("Program-drawn canvas artwork remains in the formal runtime");
if (/<!--|\/\*/.test(index + game + styles) || /^\s*\/\//m.test(game) || /\s\/\//.test(game)) errors.push("Source comments remain in the active runtime");

for (const [key, relativePath] of Object.entries(manifest)) {
  if (!relativePath.startsWith("./assets/")) {
    errors.push(`Asset ${key} is not project-relative`);
    continue;
  }
  const target = path.join(clientRoot, relativePath.slice(2));
  try {
    await access(target);
    if ((await stat(target)).size === 0) errors.push(`Asset ${key} is empty`);
  } catch {
    errors.push(`Asset ${key} is missing: ${relativePath}`);
  }
}

const allowedExtensions = new Set([".html", ".js", ".css", ".json", ".png", ".webp"]);
for (const file of clientFiles) {
  if (!allowedExtensions.has(path.extname(file))) errors.push(`Unexpected runtime file type: ${file}`);
}

const runtimeAssets = clientFiles.filter((file) => file.startsWith("assets/"));
for (const asset of runtimeAssets) {
  if (!referencedAssets.has(asset)) errors.push(`Unused runtime asset: ${asset}`);
}
for (const asset of referencedAssets) {
  if (!runtimeAssets.includes(asset)) errors.push(`Referenced runtime asset is absent: ${asset}`);
}

if (errors.length) {
  process.stderr.write(`${errors.join("\n")}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Verified portrait H5 runtime, generated-art boundary, ${runtimeAssets.length} active assets, input, interruption, and source structure\n`);
}

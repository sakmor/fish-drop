import { cp, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = path.join(projectRoot, "client");
const distRoot = path.join(projectRoot, "dist");
const outputRoot = path.join(distRoot, "pages");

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

async function hash(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

await rm(distRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });
await cp(clientRoot, outputRoot, { recursive: true });

const sourceFiles = await listFiles(clientRoot);
const outputFiles = await listFiles(outputRoot);
if (JSON.stringify(sourceFiles) !== JSON.stringify(outputFiles)) throw new Error("Build file list does not match the formal client");
for (const file of sourceFiles) {
  if (await hash(path.join(clientRoot, file)) !== await hash(path.join(outputRoot, file))) {
    throw new Error(`Build content mismatch: ${file}`);
  }
}

process.stdout.write(`Built and verified ${sourceFiles.length} file in ${outputRoot}\n`);


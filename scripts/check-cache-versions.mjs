import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const expectedVersion = "cbt-release-20261219";
const runtimeFiles = ["index.html"];

async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.isFile() && entry.name.endsWith(".js")) runtimeFiles.push(path);
  }
}

for (const entry of await readdir(".", { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith(".js")) runtimeFiles.push(entry.name);
}
for (const directory of ["views", "modules"]) {
  try { await collect(directory); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

const failures = [];
const importPattern = /(?:from\s+|import\s*\(\s*)["'](\.{1,2}\/[^"']+\.js)(?:\?v=([^"']+))?["']/g;
for (const path of runtimeFiles) {
  const source = await readFile(path, "utf8");
  for (const match of source.matchAll(importPattern)) {
    if (match[2] !== expectedVersion) failures.push(path + ": " + match[1] + " must use ?v=" + expectedVersion);
  }
  if (path === "index.html") {
    for (const asset of ["styles.css", "app.js"]) {
      const match = source.match(new RegExp("(?:href|src)=['\"]\\./" + asset + "\\?v=([^'\"]+)['\"]"));
      if (match?.[1] !== expectedVersion) failures.push("index.html: " + asset + " must use ?v=" + expectedVersion);
    }
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Cache-busting checks passed for " + expectedVersion + ".");

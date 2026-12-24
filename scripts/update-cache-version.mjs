import { readFile, writeFile, readdir } from "node:fs/promises";
import { join } from "node:path";

// For each release, change this one value and run: npm run cache:release
const RELEASE_VERSION = "cbt-release-20261224-classy-themes-1";
const targets = ["index.html"];

async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.isFile() && entry.name.endsWith(".js")) targets.push(path);
  }
}

for (const entry of await readdir(".", { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith(".js")) targets.push(entry.name);
}
for (const directory of ["views", "modules"]) {
  try { await collect(directory); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

for (const path of targets) {
  const source = await readFile(path, "utf8");
  let updated = source.replace(
    /((?:from\s+|import\s*\(\s*)["'])(\.{1,2}\/[^"']+\.js)(?:\?v=[^"']*)?(["'])/g,
    "$1$2?v=" + RELEASE_VERSION + "$3"
  );
  if (path === "index.html") {
    updated = updated.replace(
      /((?:href|src)=["']\.\/(?:styles\.css|appearance\.css|app\.js))(?:\?v=[^"']*)?(["'])/g,
      "$1?v=" + RELEASE_VERSION + "$2"
    );
  }
  if (updated !== source) await writeFile(path, updated);
}
console.log("Updated cache token to " + RELEASE_VERSION + ".");

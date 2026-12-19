import { readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const targets = [];
async function visit(directory, extensions = [".js"]) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await visit(path, extensions);
    else if (entry.isFile() && extensions.some(extension => entry.name.endsWith(extension))) targets.push(path);
  }
}

for (const entry of await readdir(".", { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith(".js")) targets.push(entry.name);
}
for (const directory of ["views", "modules"]) {
  try { await visit(directory); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
try { await visit("scripts", [".mjs"]); } catch (error) {
  if (error.code !== "ENOENT") throw error;
}
targets.sort();
if (!targets.length) throw new Error("No JavaScript modules found.");
for (const path of targets) execFileSync(process.execPath, ["--check", path], { stdio: "inherit" });
console.log("Syntax checks passed for " + targets.length + " JavaScript modules and scripts.");

// Works around a Next.js bug on Windows: the static export writes prefetch files
// as "__next.projects/__PAGE__.txt", but the browser requests
// "__next.projects.__PAGE__.txt" and gets a 404. Does nothing on Linux and macOS.
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(import.meta.dirname, "../out");

const prefetchDirs = fs
  .readdirSync(outDir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("__next."))
  .map((entry) => path.join(entry.parentPath, entry.name));

for (const dir of prefetchDirs) {
  for (const entry of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = path.join(entry.parentPath, entry.name);
    const flatName = path.relative(path.dirname(dir), file).split(path.sep).join(".");
    fs.renameSync(file, path.join(path.dirname(dir), flatName));
  }
  fs.rmSync(dir, { recursive: true });
}

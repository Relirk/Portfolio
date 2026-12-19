// Creates the 640px version ("-640.webp") and the picture for link previews
// ("-og.jpg") of every project cover.
// Run "npm run thumbs" after adding a cover.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "src/data/projects.json"), "utf8"));
const covers = new Set(Object.values(data).flatMap((list) => list.map((p) => p.cover_image)));

for (const cover of covers) {
  const source = path.join(root, "public", cover);
  await sharp(source)
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 72 })
    .toFile(source.replace(/\.webp$/, "-640.webp"));
  // Upright screenshots are shown whole, on the colour of the site.
  await sharp(source)
    .resize({ width: 1200, height: 630, fit: "contain", background: "#12141c" })
    .flatten({ background: "#12141c" })
    .jpeg({ quality: 76, mozjpeg: true })
    .toFile(source.replace(/\.webp$/, "-og.jpg"));
}
console.log(`${covers.size} covers processed`);

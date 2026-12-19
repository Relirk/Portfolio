// Prints scripts/cv.html as the PDF that visitors download.
// Run "npm run cv" after editing cv.html.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const here = import.meta.dirname;
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(here, "cv.html")).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);

const overflowing = await page.evaluate(() =>
  [...document.querySelectorAll(".page")].some((sheet) => sheet.scrollHeight > sheet.clientHeight),
);
if (overflowing) throw new Error("cv.html does not fit its pages");

await page.pdf({
  path: path.join(here, "../public/assets/cv/cv-folvera.pdf"),
  preferCSSPageSize: true,
  printBackground: true,
  tagged: true,
});
await browser.close();
console.log("cv-folvera.pdf created");

// Build assets/Pedro-Rosado-CV.pdf from cv/cv.html with headless Chromium.
// Usage (from the repository root):  node cv/build-cv.js
// Fails if the CV no longer fits on one A4 page.
const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const src = path.join(__dirname, "cv.html");
  const out = path.join(__dirname, "..", "assets", "Pedro-Rosado-CV.pdf");

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + src, { waitUntil: "load" });
  await page.emulateMedia({ media: "print" });

  // Margins come from @page in cv.html
  const pdf = await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  await browser.close();

  // Count pages in the generated file: one-page CV is a hard requirement
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`Wrote ${out} (${pages} page${pages === 1 ? "" : "s"})`);
  if (pages !== 1) process.exit(1);
})();

import { copyFileSync, existsSync } from "node:fs";

const pages = [
  ["dist/delete-account.html", "dist/delete-account"],
  ["dist/privacy.html", "dist/privacy"],
  ["dist/terms.html", "dist/terms"],
];

pages.forEach(([htmlFile, prettyPath]) => {
  if (!existsSync(htmlFile)) {
    throw new Error(`${htmlFile} was not produced by the Vite build.`);
  }
  // Render serves the extensionless file at the public path with HTTP 200.
  copyFileSync(htmlFile, prettyPath);
});

console.log("Published static privacy, terms, and delete-account pages.");

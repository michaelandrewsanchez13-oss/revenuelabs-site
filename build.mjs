import { cpSync, mkdirSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
for (const file of ["index.html", "styles.css", "main.js", "favicon.svg"]) {
  cpSync(file, "dist/" + file);
}
console.log("Built static site into dist/");

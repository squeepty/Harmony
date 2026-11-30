import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
for (const entry of ["index.html", "style.css", "assets", "studio"]) {
  await cp(entry, `dist/${entry}`, { recursive: true });
}
await mkdir("dist/original", { recursive:true });
const original = await readFile("index.html", "utf8");
await writeFile("dist/original/index.html", original.replace("<head>", '<head><base href="../">'));

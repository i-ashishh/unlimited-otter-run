import fs from "node:fs";
import assert from "node:assert";

for (const f of ["index.html", "style.css", "script.js"]) {
  assert(fs.existsSync(f), `Missing required file: ${f}`);
}
const html = fs.readFileSync("index.html", "utf8");
assert(html.includes('href="style.css"') && html.includes('src="script.js"'), "Asset links missing in index.html");
console.log("UNLIMITED OTTER RUN structure check passed.");

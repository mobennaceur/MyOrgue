// Recopie les constantes de core/include/orgue.h en TypeScript : une seule source pour le moteur, le Web et l'application iPhone.
import { readFileSync, writeFileSync } from "node:fs";
const h = readFileSync(
  new URL("../core/include/orgue.h", import.meta.url),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");
let out = "// Fichier produit par tools/protocole.mjs : ne pas modifier.\n";
for (const [, body] of h.matchAll(/enum\s*\w*\s*\{([\s\S]*?)\}/g)) {
  let v = 0;
  for (const it of body
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)) {
    const [n, x] = it.split("=").map((s) => s.trim());
    if (x !== undefined) v = +x;
    out += `export const ${n} = ${v};\n`;
    v++;
  }
  out += "\n";
}
writeFileSync(new URL("../web/src/engine/ops.ts", import.meta.url), out);

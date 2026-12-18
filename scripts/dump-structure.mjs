import { describe } from "../src/engine/iching.ts";
import { writeFileSync } from "node:fs";

const out = [];
for (let id = 1; id <= 64; id++) {
  const d = describe(id);
  out.push({
    id,
    name: d.name,
    upper: d.upperTrigram,
    lower: d.lowerTrigram,
    palace: d.palace,
    element: d.palaceElement,
    shi: d.shi,
    ying: d.ying,
    stage: d.stage,
    lines: d.lines,
    symbol: d.symbol,
  });
}
writeFileSync(new URL("./ref-structure.json", import.meta.url), JSON.stringify(out, null, 1), "utf8");
console.log("wrote", out.length, "entries");
for (const e of out.slice(16, 32)) {
  console.log(e.id, e.name, e.upper + "/" + e.lower, "宫:" + e.palace + e.element, "世" + e.shi + "应" + e.ying);
}

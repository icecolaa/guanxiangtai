// Contract test: verify hexagrams_25_32.part.json structure fields match engine describe(id)
import { readFileSync } from "node:fs";
import { describe } from "../src/engine/iching.ts";

const rows = JSON.parse(readFileSync(new URL("../src/data/hexagrams_25_32.part.json", import.meta.url), "utf8"));
let fails = 0;
for (const h of rows) {
  const ref = describe(h.id);
  const check = (label, ok) => { if (!ok) { console.log("FAIL", h.id, h.name, label); fails++; } };
  check("name", h.name === ref.name);
  check("symbol", h.symbol === ref.symbol);
  check("lines", JSON.stringify(h.lines) === JSON.stringify(ref.lines));
  check("upper", h.upperTrigram === ref.upperTrigram);
  check("lower", h.lowerTrigram === ref.lowerTrigram);
  check("palace", h.palace === ref.palace);
  check("element", h.palaceElement === ref.palaceElement);
  if (h.yao?.length !== 6) { console.log("FAIL", h.id, "yao count"); fails++; }
  else h.yao.forEach((y, i) => {
    const v = ref.lines[i], n = v ? "九" : "六";
    const name = i === 0 ? "初" + n : i === 5 ? "上" + n : n + "一二三四五"[i];
    check(`yao${i + 1}.pos`, y.pos === i + 1);
    check(`yao${i + 1}.name`, y.name === name);
    for (const k of ["original", "xiaoxiang", "interpretation", "decisionAdvice", "verdict"])
      if (typeof y[k] !== "string" || !y[k].trim()) { console.log("FAIL", h.id, name, k); fails++; }
  });
}
console.log(fails === 0 ? "PART FILE OK (structure contract)" : fails + " failures");
process.exitCode = fails === 0 ? 0 : 1;

// Build the two shard prompts for DeepSeek subagents (1-16 and 17-32), injecting the reference dump and example.
import { readFileSync, writeFileSync } from "node:fs";
import { describe } from "../src/engine/iching.ts";

const template = readFileSync(new URL("./deepseek-shard-prompt.md", import.meta.url), "utf8");
const example = readFileSync(new URL("../src/data/hexagrams_25_32.part.json", import.meta.url), "utf8");
const json = JSON.parse(example);
const exampleSlice = JSON.stringify(json.slice(0, 1), null, 1);

const ref = [];
for (let id = 1; id <= 64; id++) {
  const d = describe(id);
  ref.push(`${d.id} ${d.name} symbol=${d.symbol} upper=${d.upperTrigram} lower=${d.lowerTrigram} palace=${d.palace} element=${d.palaceElement} lines=[${d.lines.join(",")}]`);
}
const refText = ref.join("\n");

const start = Number(process.argv[2] || 1), end = Number(process.argv[3] || 16);
const p = template
  .replace("@@REF@@", refText)
  .replace("@@EXAMPLE@@", exampleSlice)
  .replaceAll("@@START@@", String(start))
  .replaceAll("@@END@@", String(end))
  .replaceAll("@@STARTFILE@@", String(start).padStart(2, "0"))
  .replaceAll("@@ENDFILE@@", String(end).padStart(2, "0"));
writeFileSync(new URL(`./shard-prompt-${start}-${end}.md`, import.meta.url), p, "utf8");
console.log("wrote shard-prompt-" + start + "-" + end + ".md, length", p.length);

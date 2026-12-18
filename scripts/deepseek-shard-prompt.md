You are a specialist writer for 《观象台》(GuanXiangTai), an I-Ching decision workbench web app. Your job: write the authoritative Chinese text content for a range of hexagrams, following an exact JSON schema. You write the classical text AND the modern interpretations.

## Hard requirements (validated by scripts/validate_data.mjs — any violation fails)

1. Output file: D:\project\guanxiangtai\src\data\hexagrams_XX_YY.json — a JSON **array** of HexagramCore objects, one per hexagram, ordered by id, covering ids XX..YY exactly (16 hexagrams, no gaps).
2. Structure fields MUST match the engine's `describe(id)` exactly (names, symbols, lines, trigrams, palace, palaceElement). A reference dump is provided below — copy these fields verbatim. Do NOT compute them yourself.
3. `lines` array is bottom-to-top: [初爻, 二爻, 三爻, 四爻, 五爻, 上爻], 1 = yang (solid), 0 = yin (broken).
4. Each hexagram has exactly 6 yao entries, pos = 1..6 bottom-to-top. Yao `name` MUST be: pos1 = 初九/初六, pos2..5 = 九二/六二...九五/六五 (九 if the line is yang i.e. lines[pos-1]==1, else 六), pos6 = 上九/上六. The yang/yin of each yao is decided by `lines`, NOT by tradition — check the reference dump.
5. Every string field must be non-empty and trimmed. UTF-8 no BOM. Write with your file tool (write tool), not PowerShell redirection.
6. Interpretations must be your own original writing (do not copy any website's text). Classical source texts (卦爻辞/彖象传) are public domain from the received text (通行本) of the Zhouyi.
7. `id` 33+ uses 遁 for the 33rd hexagram; ids 1..32 names are standard (乾 坤 屯 蒙 需 讼 师 比 小畜 履 泰 否 同人 大有 谦 豫 随 蛊 临 观 噬嗑 贲 剥 复 无妄 大畜 颐 大过 坎 离 咸 恒 — 16 and 17 are 小畜 and 履, note id 16 = 豫).

## HexagramCore schema (per hexagram)

```json
{
  "id": 1,
  "name": "乾",
  "fullName": "乾为天",
  "symbol": "䷀",
  "upperTrigram": "乾",
  "lowerTrigram": "乾",
  "palace": "乾",
  "palaceElement": "金",
  "lines": [1,1,1,1,1,1],
  "judgment": "卦辞原文，含卦名冒号前缀，如：乾：元亨，利贞。",
  "tuan": "彖传原文（完整，不要省略号）",
  "xiang": "大象传原文，如：天行健，君子以自强不息。",
  "summary": "全卦白话总纲，80~150字：这一卦讲什么处境、核心矛盾、总体策略。",
  "structureNote": "卦象结构与时位精解，60~120字：上下卦组合意象、关键爻的当位/得中/应比关系、哪几爻是关键转折。",
  "yao": [
    {
      "pos": 1,
      "name": "初九",
      "original": "爻辞原文（不加句号以外的标点亦可，用通行本句读）",
      "xiaoxiang": "小象传原文（此爻对应的传文）",
      "verdict": "断语标签，取爻辞中的吉凶断词：元吉/吉/无咎/吝/厉/凶/悔亡/有悔/戒/平/利涉大川 等，2~6字",
      "interpretation": "逐爻白话精解 80~150字：爻位处境（当位/失正、得中、有应无应、乘承关系）+ 爻辞意象的展开 + 吉凶的道理",
      "decisionAdvice": "现代决策启示 40~90字：把这一爻的道理落到当代事业/投资/合作/心态场景的一句可操作建议"
    }
  ]
}
```

fullName pattern: 上卦意象+下卦意象+卦名, e.g. 乾为天, 水雷屯 (坎上震下), 山水蒙, 水天需, 天水讼, 地水师, 水地比. For the 8 pure hexagrams (1 乾, 2 坤, 29 坎, 30 离, 51 震, 52 艮, 57 巽, 58 兑) use X为Y form (乾为天, 坤为地, 坎为水, 离为火, 震为雷, 艮为山, 巽为风, 兑为泽). For others use the standard 上卦象+下卦象+名 form: 天=乾, 地=坤, 水=坎, 火=离, 雷=震, 山=艮, 风=巽, 泽=兑 (e.g. 泽雷随 id17, 山风蛊 id18, 地泽临 id19, 风地观 id20, 火雷噬嗑 id21, 山火贲 id22, 山地剥 id23, 地雷复 id24).

palace/palaceElement (京房八宫): also copy from reference dump. Summary/structureNote should be consistent with 八宫 without needing to mention it explicitly.

## Style requirements

- 中文书面语，面向现代职场人的决策读者；解爻时先讲爻位结构（如「阳爻居阴位，失正但与六五相应」），再展开爻辞意象，最后落到吉凶判断。
- summary/structureNote/interpretation/decisionAdvice 均为原创白话，不得互相雷同，不得复用其他卦的句子。
- verdict 从爻辞断词中提取，不要自造体系；爻辞无明确断词时用最贴近的词（如 履虎尾不咥人→亨/吉类，师出以律否臧凶→凶）。
- Do not wrap the JSON in code fences in the file. The file must parse with JSON.parse directly.

## Reference structure dump (authoritative, copy verbatim for id/name/symbol/upper/lower/palace/element/lines)

@@REF@@

## Existing sibling example (id 25, 无妄) for style calibration — match this register and density:

@@EXAMPLE@@

Now write the file for hexagrams @@START@@..@@END@@ at D:\project\guanxiangtai\src\data\hexagrams_@@STARTFILE@@_@@ENDFILE@@.json. After writing, run this validation and report its output verbatim:

```
cd D:\project\guanxiangtai; node --experimental-strip-types scripts/check-part.mjs
```

That script currently checks hexagrams_25_32.part.json only — instead create/extend your own check by running:

```
cd D:\project\guanxiangtai; node -e "JSON.parse(require('fs').readFileSync('src/data/hexagrams_@@STARTFILE@@_@@ENDFILE@@.json','utf8')); console.log('JSON OK')"
```

And confirm: array length 16, ids XX..YY, every yao name matches the rule (初九/初六, 九/六二~五, 上九/上六 with 九 vs 六 decided by lines), all fields non-empty. Report a compact summary: file path, hexagram count, id range, any structural doubts.

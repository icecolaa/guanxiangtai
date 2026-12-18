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

1 乾 symbol=䷀ upper=乾 lower=乾 palace=乾 element=金 lines=[1,1,1,1,1,1]
2 坤 symbol=䷁ upper=坤 lower=坤 palace=坤 element=土 lines=[0,0,0,0,0,0]
3 屯 symbol=䷂ upper=坎 lower=震 palace=坎 element=水 lines=[1,0,0,0,1,0]
4 蒙 symbol=䷃ upper=艮 lower=坎 palace=离 element=火 lines=[0,1,0,0,0,1]
5 需 symbol=䷄ upper=坎 lower=乾 palace=坤 element=土 lines=[1,1,1,0,1,0]
6 讼 symbol=䷅ upper=乾 lower=坎 palace=离 element=火 lines=[0,1,0,1,1,1]
7 师 symbol=䷆ upper=坤 lower=坎 palace=坎 element=水 lines=[0,1,0,0,0,0]
8 比 symbol=䷇ upper=坎 lower=坤 palace=坤 element=土 lines=[0,0,0,0,1,0]
9 小畜 symbol=䷈ upper=巽 lower=乾 palace=巽 element=木 lines=[1,1,1,0,1,1]
10 履 symbol=䷉ upper=乾 lower=兑 palace=艮 element=土 lines=[1,1,0,1,1,1]
11 泰 symbol=䷊ upper=坤 lower=乾 palace=坤 element=土 lines=[1,1,1,0,0,0]
12 否 symbol=䷋ upper=乾 lower=坤 palace=乾 element=金 lines=[0,0,0,1,1,1]
13 同人 symbol=䷌ upper=乾 lower=离 palace=离 element=火 lines=[1,0,1,1,1,1]
14 大有 symbol=䷍ upper=离 lower=乾 palace=乾 element=金 lines=[1,1,1,1,0,1]
15 谦 symbol=䷎ upper=坤 lower=艮 palace=兑 element=金 lines=[0,0,1,0,0,0]
16 豫 symbol=䷏ upper=震 lower=坤 palace=震 element=木 lines=[0,0,0,1,0,0]
17 随 symbol=䷐ upper=兑 lower=震 palace=震 element=木 lines=[1,0,0,1,1,0]
18 蛊 symbol=䷑ upper=艮 lower=巽 palace=巽 element=木 lines=[0,1,1,0,0,1]
19 临 symbol=䷒ upper=坤 lower=兑 palace=坤 element=土 lines=[1,1,0,0,0,0]
20 观 symbol=䷓ upper=巽 lower=坤 palace=乾 element=金 lines=[0,0,0,0,1,1]
21 噬嗑 symbol=䷔ upper=离 lower=震 palace=巽 element=木 lines=[1,0,0,1,0,1]
22 贲 symbol=䷕ upper=艮 lower=离 palace=艮 element=土 lines=[1,0,1,0,0,1]
23 剥 symbol=䷖ upper=艮 lower=坤 palace=乾 element=金 lines=[0,0,0,0,0,1]
24 复 symbol=䷗ upper=坤 lower=震 palace=坤 element=土 lines=[1,0,0,0,0,0]
25 无妄 symbol=䷘ upper=乾 lower=震 palace=巽 element=木 lines=[1,0,0,1,1,1]
26 大畜 symbol=䷙ upper=艮 lower=乾 palace=艮 element=土 lines=[1,1,1,0,0,1]
27 颐 symbol=䷚ upper=艮 lower=震 palace=巽 element=木 lines=[1,0,0,0,0,1]
28 大过 symbol=䷛ upper=兑 lower=巽 palace=震 element=木 lines=[0,1,1,1,1,0]
29 坎 symbol=䷜ upper=坎 lower=坎 palace=坎 element=水 lines=[0,1,0,0,1,0]
30 离 symbol=䷝ upper=离 lower=离 palace=离 element=火 lines=[1,0,1,1,0,1]
31 咸 symbol=䷞ upper=兑 lower=艮 palace=兑 element=金 lines=[0,0,1,1,1,0]
32 恒 symbol=䷟ upper=震 lower=巽 palace=震 element=木 lines=[0,1,1,1,0,0]
33 遯 symbol=䷠ upper=乾 lower=艮 palace=乾 element=金 lines=[0,0,1,1,1,1]
34 大壮 symbol=䷡ upper=震 lower=乾 palace=坤 element=土 lines=[1,1,1,1,0,0]
35 晋 symbol=䷢ upper=离 lower=坤 palace=乾 element=金 lines=[0,0,0,1,0,1]
36 明夷 symbol=䷣ upper=坤 lower=离 palace=坎 element=水 lines=[1,0,1,0,0,0]
37 家人 symbol=䷤ upper=巽 lower=离 palace=巽 element=木 lines=[1,0,1,0,1,1]
38 睽 symbol=䷥ upper=离 lower=兑 palace=艮 element=土 lines=[1,1,0,1,0,1]
39 蹇 symbol=䷦ upper=坎 lower=艮 palace=兑 element=金 lines=[0,0,1,0,1,0]
40 解 symbol=䷧ upper=震 lower=坎 palace=震 element=木 lines=[0,1,0,1,0,0]
41 损 symbol=䷨ upper=艮 lower=兑 palace=艮 element=土 lines=[1,1,0,0,0,1]
42 益 symbol=䷩ upper=巽 lower=震 palace=巽 element=木 lines=[1,0,0,0,1,1]
43 夬 symbol=䷪ upper=兑 lower=乾 palace=坤 element=土 lines=[1,1,1,1,1,0]
44 姤 symbol=䷫ upper=乾 lower=巽 palace=乾 element=金 lines=[0,1,1,1,1,1]
45 萃 symbol=䷬ upper=兑 lower=坤 palace=兑 element=金 lines=[0,0,0,1,1,0]
46 升 symbol=䷭ upper=坤 lower=巽 palace=震 element=木 lines=[0,1,1,0,0,0]
47 困 symbol=䷮ upper=兑 lower=坎 palace=兑 element=金 lines=[0,1,0,1,1,0]
48 井 symbol=䷯ upper=坎 lower=巽 palace=震 element=木 lines=[0,1,1,0,1,0]
49 革 symbol=䷰ upper=兑 lower=离 palace=坎 element=水 lines=[1,0,1,1,1,0]
50 鼎 symbol=䷱ upper=离 lower=巽 palace=离 element=火 lines=[0,1,1,1,0,1]
51 震 symbol=䷲ upper=震 lower=震 palace=震 element=木 lines=[1,0,0,1,0,0]
52 艮 symbol=䷳ upper=艮 lower=艮 palace=艮 element=土 lines=[0,0,1,0,0,1]
53 渐 symbol=䷴ upper=巽 lower=艮 palace=艮 element=土 lines=[0,0,1,0,1,1]
54 归妹 symbol=䷵ upper=震 lower=兑 palace=兑 element=金 lines=[1,1,0,1,0,0]
55 丰 symbol=䷶ upper=震 lower=离 palace=坎 element=水 lines=[1,0,1,1,0,0]
56 旅 symbol=䷷ upper=离 lower=艮 palace=离 element=火 lines=[0,0,1,1,0,1]
57 巽 symbol=䷸ upper=巽 lower=巽 palace=巽 element=木 lines=[0,1,1,0,1,1]
58 兑 symbol=䷹ upper=兑 lower=兑 palace=兑 element=金 lines=[1,1,0,1,1,0]
59 涣 symbol=䷺ upper=巽 lower=坎 palace=离 element=火 lines=[0,1,0,0,1,1]
60 节 symbol=䷻ upper=坎 lower=兑 palace=坎 element=水 lines=[1,1,0,0,1,0]
61 中孚 symbol=䷼ upper=巽 lower=兑 palace=艮 element=土 lines=[1,1,0,0,1,1]
62 小过 symbol=䷽ upper=震 lower=艮 palace=兑 element=金 lines=[0,0,1,1,0,0]
63 既济 symbol=䷾ upper=坎 lower=离 palace=坎 element=水 lines=[1,0,1,0,1,0]
64 未济 symbol=䷿ upper=离 lower=坎 palace=离 element=火 lines=[0,1,0,1,0,1]

## Existing sibling example (id 25, 无妄) for style calibration — match this register and density:

[
 {
  "id": 25,
  "name": "无妄",
  "fullName": "天雷无妄",
  "symbol": "䷘",
  "upperTrigram": "乾",
  "lowerTrigram": "震",
  "palace": "巽",
  "palaceElement": "木",
  "lines": [
   1,
   0,
   0,
   1,
   1,
   1
  ],
  "judgment": "无妄：元亨利贞。其匪正有眚，不利有攸往。",
  "tuan": "无妄，刚自外来而为主于内。动而健，刚中而应，大亨以正，天之命也。其匪正有眚，不利有攸往，无妄之往，何之矣？天命不佑，行矣哉？",
  "xiang": "天下雷行，物与无妄；先王以茂对时育万物。",
  "summary": "无妄卦讲「顺应自然正道、不存非分妄念」。上乾天、下震雷，雷动于天下而万物各依天性生长。唯有发心纯正、行动合规律才能大亨；一旦掺杂投机妄求，便会失去天命护佑而招致灾眚。",
  "structureNote": "内震动而外乾健，九五刚中居尊、六二中正相应。初二四五皆正诚获吉或可贞，三爻无妄遇灾，上九则戒极位仍妄动致祸。",
  "yao": [
   {
    "pos": 1,
    "name": "初九",
    "original": "无妄，往吉。",
    "xiaoxiang": "无妄之往，得志也。",
    "verdict": "吉",
    "interpretation": "初九刚正起步，心中全无虚妄私心，凭着真诚与正道向前迈进，自能顺遂如愿、大获吉祥。",
    "decisionAdvice": "起步阶段保持动机纯正、脚踏实地，少算计捷径，往前推进即可顺水推舟。"
   },
   {
    "pos": 2,
    "name": "六二",
    "original": "不耕获，不菑畬，则利有攸往。",
    "xiaoxiang": "不耕获，未富也。",
    "verdict": "利往",
    "interpretation": "耕种时不去预设立刻收获，开荒时不贪图立刻变成熟田。六二中正顺应自然过程，只管认真做好当下动作而不执着功利结果，反倒无往不利。",
    "decisionAdvice": "专注把产品或基本功做扎实，别在刚播种时就整天盯着短期 ROI 焦虑。"
   },
   {
    "pos": 3,
    "name": "六三",
    "original": "无妄之灾，或系之牛，行人之得，邑人之灾。",
    "xiaoxiang": "行人得牛，邑人灾也。",
    "verdict": "无妄之灾",
    "interpretation": "别人把牛拴在路边，过路人顺手牵走了，村里无辜的人反被怀疑追责。喻自身未做错事却遭遇飞来横祸或替人背锅，纯属不可控意外。",
    "decisionAdvice": "遇到纯属外部波及的意外损失时，别陷入自责内耗，迅速做好隔离止损与事实留痕。"
   },
   {
    "pos": 4,
    "name": "九四",
    "original": "可贞，无咎。",
    "xiaoxiang": "可贞，无咎，固有之也。",
    "verdict": "无咎",
    "interpretation": "九四阳刚居阴位虽非正位，但在近君之际能够安守本分、坚持纯正而不起非分妄想，稳固己有基础便可无过失。",
    "decisionAdvice": "守好现有阵地和授权边界，不眼红外部短期泡沫，就是最稳的策略。"
   },
   {
    "pos": 5,
    "name": "九五",
    "original": "无妄之疾，勿药有喜。",
    "xiaoxiang": "无妄之药，不可试也。",
    "verdict": "勿药有喜",
    "interpretation": "本来行事毫无妄失却偶然遇到一点小毛病或波动，切忌病急乱投医胡乱折腾；顺其自然静养观察，不用乱吃药自然痊愈有喜。",
    "decisionAdvice": "基本面健康但数据出现短期正常波动时，别乱改核心架构或频繁换策略，静观即可恢复。"
   },
   {
    "pos": 6,
    "name": "上九",
    "original": "无妄，行有眚，无攸利。",
    "xiaoxiang": "无妄之行，穷之灾也。",
    "verdict": "有眚",
    "interpretation": "已到全卦最顶点，局势穷尽而不宜再强行出击；此时即便自认为没有私心，只要逆势强动依然会招致灾眚，毫无益处。",
    "decisionAdvice": "周期走到尾声时，别拿「我出发点是好的」当继续硬冲的理由，立刻收手停步。"
   }
  ]
 }
]

Now write the file for hexagrams 17..32 at D:\project\guanxiangtai\src\data\hexagrams_17_32.json. After writing, run this validation and report its output verbatim:

```
cd D:\project\guanxiangtai; node --experimental-strip-types scripts/check-part.mjs
```

That script currently checks hexagrams_25_32.part.json only — instead create/extend your own check by running:

```
cd D:\project\guanxiangtai; node -e "JSON.parse(require('fs').readFileSync('src/data/hexagrams_17_32.json','utf8')); console.log('JSON OK')"
```

And confirm: array length 16, ids XX..YY, every yao name matches the rule (初九/初六, 九/六二~五, 上九/上六 with 九 vs 六 decided by lines), all fields non-empty. Report a compact summary: file path, hexagram count, id range, any structural doubts.

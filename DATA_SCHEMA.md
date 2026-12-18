# 《观象台》协同数据规范（SCHEMA）

项目根目录：`D:\project\guanxiangtai`

## 1. 数据文件分工（严格分文件，避免覆盖冲突）

- `src/data/hexagrams_01_16.json`：1~16 卦（乾→豫）`HexagramCore[]` —— **DeepSeek**
- `src/data/hexagrams_17_32.json`：17~32 卦（随→恒）`HexagramCore[]` —— **DeepSeek**
- `src/data/terms.json`：26 条以上核心术语卡 `TermCard[]` —— **DeepSeek**
- `src/data/hexagrams_33_48.json`：33~48 卦（遁→井）`HexagramCore[]` —— **Codex**
- `src/data/hexagrams_49_64.json`：49~64 卦（革→未济）`HexagramCore[]` —— **Antigravity**
- `src/data/decisions_01_32.json`：1~32 卦起卦断语与场景映射 `HexagramDecision[]` —— **Muse（星星）**
- `src/data/decisions_33_64.json`：33~64 卦起卦断语与场景映射 `HexagramDecision[]` —— **Muse 2**
- `src/engine/iching.ts` + `scripts/validate_data.mjs`：算法与数据校验引擎 —— **Codex**

## 2. `HexagramCore` JSON 示例

```json
[
  {
    "id": 1,
    "name": "乾",
    "fullName": "乾为天",
    "symbol": "䷀",
    "upperTrigram": "乾",
    "lowerTrigram": "乾",
    "palace": "乾",
    "palaceElement": "金",
    "lines": [1, 1, 1, 1, 1, 1],
    "judgment": "元，亨，利，贞。",
    "tuan": "大哉乾元，万物资始，乃统天……",
    "xiang": "天行健，君子以自强不息。",
    "summary": "...",
    "structureNote": "...",
    "yao": [
      {
        "pos": 1,
        "name": "初九",
        "original": "潜龙勿用。",
        "xiaoxiang": "潜龙勿用，阳在下也。",
        "verdict": "守静",
        "interpretation": "...",
        "decisionAdvice": "..."
      }
    ]
  }
]
```

## 3. `HexagramDecision` JSON 示例

```json
[
  {
    "id": 1,
    "name": "乾",
    "stance": "进",
    "divinationVerdict": "时乘六龙，刚健进取；但初爻宜蓄势，上爻戒亢极。",
    "timing": "顺势开局与全力推进期",
    "riskWarning": "切忌脱离实力盲目扩张，高处须防孤立折损。",
    "scenarios": {
      "career": "...",
      "wealth": "...",
      "relationship": "...",
      "mindset": "..."
    },
    "doList": ["定立长期方向", "持续打磨核心能力"],
    "avoidList": ["锋芒过露", "脱离团队孤行"]
  }
]
```

## 4. `TermCard` JSON 示例

```json
[
  {
    "id": "yuan-heng-li-zhen",
    "term": "元亨利贞",
    "pinyin": "yuán hēng lì zhēn",
    "category": "义理心法",
    "summary": "周易四德：创始、通达、合宜、守正。",
    "detail": "...",
    "exampleHexagramId": 1,
    "decisionTip": "..."
  }
]
```

注意：`lines` 数组顺序固定为 **自下而上 `[初爻, 二爻, 三爻, 四爻, 五爻, 上爻]`**，`0` 为阴爻，`1` 为阳爻。UTF-8 无 BOM 编码。

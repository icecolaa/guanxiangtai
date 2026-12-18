export type YaoBit = 0 | 1; // 0 = 阴爻 (--), 1 = 阳爻 (—)

export type TrigramName = '乾' | '兑' | '离' | '震' | '巽' | '坎' | '艮' | '坤';
export type ElementName = '金' | '木' | '水' | '火' | '土';

export interface YaoItem {
  /** 爻位 1（初）~ 6（上） */
  pos: 1 | 2 | 3 | 4 | 5 | 6;
  /** 爻名，如：初九、六二、九五、上六 */
  name: string;
  /** 爻辞原文 */
  original: string;
  /** 小象传原文 */
  xiaoxiang: string;
  /** 吉凶/断辞标签，如：元吉、吉、无咎、悔、吝、厉、凶 */
  verdict: string;
  /** 逐条白话精解（80~150字） */
  interpretation: string;
  /** 现代决策启示（40~90字） */
  decisionAdvice: string;
}

export interface HexagramCore {
  /** 文王卦序 1~64 */
  id: number;
  /** 简称，如：乾、坤、屯 */
  name: string;
  /** 全称，如：乾为天、水雷屯 */
  fullName: string;
  /** 卦象 Unicode，如：䷀ */
  symbol: string;
  /** 上卦（外卦） */
  upperTrigram: TrigramName;
  /** 下卦（内卦） */
  lowerTrigram: TrigramName;
  /** 所属八宫 */
  palace: TrigramName;
  /** 五行属性 */
  palaceElement: ElementName;
  /** 自下而上六爻阴阳数组 [初爻, 二爻, 三爻, 四爻, 五爻, 上爻] */
  lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
  /** 卦辞原文 */
  judgment: string;
  /** 彖传原文 */
  tuan: string;
  /** 大象传原文 */
  xiang: string;
  /** 全卦白话总纲（80~150字） */
  summary: string;
  /** 卦象结构与时位精解（60~120字） */
  structureNote: string;
  /** 六爻精解（必须严格 6 条，pos 1..6） */
  yao: [YaoItem, YaoItem, YaoItem, YaoItem, YaoItem, YaoItem];
}

export type StanceType = '进' | '守' | '退' | '转';

export interface HexagramDecision {
  /** 对应文王卦序 1~64 */
  id: number;
  /** 简称（便于校对），如：乾 */
  name: string;
  /** 核心行动定调 */
  stance: StanceType;
  /** 起卦一句断语（20~45字，直击时势与策略） */
  divinationVerdict: string;
  /** 关键时机判断 */
  timing: string;
  /** 常见风险警示 */
  riskWarning: string;
  /** 分场景决策映射 */
  scenarios: {
    career: string;      // 事业与职场/创业
    wealth: string;      // 财务与投资决策
    relationship: string; // 合作与人际关系
    mindset: string;     // 个人修身与心态
  };
  /** 宜 / 忌标签 */
  doList: string[];
  avoidList: string[];
}

export interface TermCard {
  id: string;
  term: string;
  pinyin: string;
  category: '象数基础' | '爻位关系' | '卦变推演' | '义理心法';
  summary: string;
  detail: string;
  exampleHexagramId: number;
  decisionTip: string;
}

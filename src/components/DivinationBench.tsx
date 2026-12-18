import React, { useState, useEffect } from 'react';
import {
  Coins,
  Sparkles,
  Hash,
  Sliders,
  RotateCcw,
  ArrowRight,
  Copy,
  Check,
  Briefcase,
  Wallet,
  Heart,
  Compass,
} from 'lucide-react';
import { HexagramCore, HexagramDecision, YaoBit } from '../types/iching';
import { HexagramGlyph } from './HexagramGlyph';

export interface DivinationOutcome {
  baseId: number;
  changedId: number | null;
  lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
  changingPositions: number[]; // 1..6
  focusRule: string;
  focusLinePositions: number[];
  methodLabel: string;
  question: string;
}

export interface DivinationPreset {
  question: string;
  autoCastToken?: number;
}

interface DivinationBenchProps {
  hexagrams: HexagramCore[];
  decisionsMap: Record<number, HexagramDecision>;
  presetRequest?: DivinationPreset;
  findHexagramByLines: (lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit]) => HexagramCore | undefined;
  computeZhuXiFocus: (
    lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit],
    changingPositions: number[]
  ) => { rule: string; focusPositions: number[]; useChangedJudgment: boolean };
  onOpenHexagram: (id: number, focusPos?: number) => void;
  onSaveNote: (outcome: DivinationOutcome, hexName: string) => void;
}

type DivMethod = 'coin' | 'dayyan' | 'number' | 'manual';

const STANCE_LABELS: Record<string, { badge: string; tip: string }> = {
  进: { badge: '进 · 适合推进', tip: '条件较为成熟，可以积极把握窗口、主动出击。' },
  守: { badge: '守 · 稳扎稳打', tip: '重在夯实基础、控制节奏，不宜盲目冒进。' },
  退: { badge: '退 · 暂避锋芒', tip: '当前阻滞或隐忧较大，宜收缩战线、蓄力待时。' },
  转: { badge: '转 · 换道破局', tip: '老路已近拐点，宜灵活调整方案、以变应变。' },
};

const QUICK_QUESTIONS = [
  '最近要不要换工作 / 接这个新项目？',
  '这个合作或花钱决定值不值得推进？',
  '这段关系接下来适合主动还是先缓一缓？',
  '今天整体运势和需要避坑的提醒？',
];

export const DivinationBench: React.FC<DivinationBenchProps> = ({
  decisionsMap,
  presetRequest,
  findHexagramByLines,
  computeZhuXiFocus,
  onOpenHexagram,
  onSaveNote,
}) => {
  const [question, setQuestion] = useState('');
  const [method, setMethod] = useState<DivMethod>('coin');
  const [coinThrows, setCoinThrows] = useState<Array<{ sum: number; bit: YaoBit; changing: boolean; label: string }>>([]);
  const [numA, setNumA] = useState('8');
  const [numB, setNumB] = useState('6');
  const [manualLines, setManualLines] = useState<[YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit]>([1, 0, 1, 0, 1, 0]);
  const [manualChanging, setManualChanging] = useState<number[]>([2]);
  const [outcome, setOutcome] = useState<DivinationOutcome | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const [copiedFlag, setCopiedFlag] = useState(false);

  const finalizeResult = (
    lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit],
    changingPositions: number[],
    methodLabel: string,
    overrideQuestion?: string
  ) => {
    const baseHex = findHexagramByLines(lines);
    if (!baseHex) return;
    let changedId: number | null = null;
    if (changingPositions.length > 0) {
      const changedLines = [...lines] as [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
      for (const p of changingPositions) {
        changedLines[p - 1] = changedLines[p - 1] === 1 ? 0 : 1;
      }
      changedId = findHexagramByLines(changedLines)?.id ?? null;
    }
    const zhu = computeZhuXiFocus(lines, changingPositions);
    setSavedFlag(false);
    const finalQ = (overrideQuestion ?? question).trim() || '当前决策与今日指引';
    setOutcome({
      baseId: baseHex.id,
      changedId,
      lines,
      changingPositions,
      focusRule: zhu.rule,
      focusLinePositions: zhu.focusPositions,
      methodLabel,
      question: finalQ,
    });
  };

  const castCoinBundle = (overrideQuestion?: string) => {
    const next: Array<{ sum: number; bit: YaoBit; changing: boolean; label: string }> = [];
    for (let i = 0; i < 6; i++) {
      const c = () => (Math.random() < 0.5 ? 2 : 3);
      const s = c() + c() + c();
      const bit: YaoBit = s === 7 || s === 9 ? 1 : 0;
      const changing = s === 6 || s === 9;
      const label = s === 9 ? '老阳 (9·动)' : s === 6 ? '老阴 (6·动)' : s === 7 ? '少阳 (7)' : '少阴 (8)';
      next.push({ sum: s, bit, changing, label });
    }
    setMethod('coin');
    setCoinThrows(next);
    const lines = next.map((x) => x.bit) as [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
    const chg = next.map((x, i) => (x.changing ? i + 1 : -1)).filter((x) => x > 0);
    finalizeResult(lines, chg, '三枚铜钱一键成卦', overrideQuestion);
  };

  useEffect(() => {
    if (!presetRequest) return;
    setQuestion(presetRequest.question);
    if (presetRequest.autoCastToken) {
      castCoinBundle(presetRequest.question);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetRequest?.autoCastToken, presetRequest?.question]);

  const throwCoinOnce = () => {
    if (coinThrows.length >= 6) return;
    // 3 coins: each 2 (tails/yin) or 3 (heads/yang) -> sum 6,7,8,9
    const c = () => (Math.random() < 0.5 ? 2 : 3);
    const s = c() + c() + c();
    const bit: YaoBit = s === 7 || s === 9 ? 1 : 0;
    const changing = s === 6 || s === 9;
    const label = s === 9 ? '老阳 (9·动)' : s === 6 ? '老阴 (6·动)' : s === 7 ? '少阳 (7)' : '少阴 (8)';
    const next = [...coinThrows, { sum: s, bit, changing, label }];
    setCoinThrows(next);
    if (next.length === 6) {
      const lines = next.map((x) => x.bit) as [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
      const chg = next.map((x, i) => (x.changing ? i + 1 : -1)).filter((x) => x > 0);
      finalizeResult(lines, chg, '三枚铜钱六摇法');
    }
  };

  const throwAllCoins = () => {
    castCoinBundle();
  };

  const runDayyan = () => {
    // True Dayyan stalk probabilities: 6=1/16, 7=5/16, 8=7/16, 9=3/16
    const pick = () => {
      const r = Math.floor(Math.random() * 16);
      if (r === 0) return 6;
      if (r <= 5) return 7;
      if (r <= 12) return 8;
      return 9;
    };
    const next = Array.from({ length: 6 }, () => {
      const s = pick();
      return {
        sum: s,
        bit: (s === 7 || s === 9 ? 1 : 0) as YaoBit,
        changing: s === 6 || s === 9,
        label: s === 9 ? '老阳 (9·动)' : s === 6 ? '老阴 (6·动)' : s === 7 ? '少阳 (7)' : '少阴 (8)',
      };
    });
    setCoinThrows(next);
    const lines = next.map((x) => x.bit) as [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
    const chg = next.map((x, i) => (x.changing ? i + 1 : -1)).filter((x) => x > 0);
    finalizeResult(lines, chg, '大衍筮法（四营十八变概率）');
  };

  const runNumberMeihua = () => {
    const a = Math.max(1, parseInt(numA, 10) || 1);
    const b = Math.max(1, parseInt(numB, 10) || 1);
    const hourBranch = Math.floor(new Date().getHours() / 2) + 1;
    // Xiantian bagua numbers 1..8 -> bits (bottom-to-top)
    const XIANTIAN_BITS: Record<number, [YaoBit, YaoBit, YaoBit]> = {
      1: [1, 1, 1], // 乾
      2: [1, 1, 0], // 兑
      3: [1, 0, 1], // 离
      4: [1, 0, 0], // 震
      5: [0, 1, 1], // 巽
      6: [0, 1, 0], // 坎
      7: [0, 0, 1], // 艮
      0: [0, 0, 0], // 坤 (8 % 8 == 0)
    };
    const up = XIANTIAN_BITS[a % 8];
    const low = XIANTIAN_BITS[b % 8];
    const lines = [...low, ...up] as [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
    const moving = ((a + b + hourBranch - 1) % 6) + 1;
    finalizeResult(lines, [moving], `梅花数理起卦（${a} / ${b} + 时辰）`);
  };

  const baseHex = outcome ? findHexagramByLines(outcome.lines) : undefined;
  const changedHex =
    outcome && outcome.changedId
      ? findHexagramByLines(
          outcome.lines.map((b, i) => (outcome.changingPositions.includes(i + 1) ? (b === 1 ? 0 : 1) : b)) as [
            YaoBit,
            YaoBit,
            YaoBit,
            YaoBit,
            YaoBit,
            YaoBit,
          ]
        )
      : undefined;
  const decision = baseHex ? decisionsMap[baseHex.id] : undefined;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '20px', alignItems: 'start' }}>
      <div className="paper-card" style={{ padding: '24px' }}>
        <div className="gold-pill" style={{ marginBottom: '8px' }}>
          新手 2 步上手 · 不写问题也能直接摇一卦
        </div>
        <h3 className="font-serif-sc" style={{ margin: '0 0 6px', fontSize: '21px' }}>
          一键问一卦（决策起卦台）
        </h3>
        <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--ink-muted)' }}>
          第 1 步：写下或点选你想问的事；第 2 步：点击「懒人一键摇完六爻」，右侧立刻给出白话结论与四维生活建议。
        </p>

        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
          ① 你现在纠结或想问什么？（选填）
        </label>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="例如：最近要不要换工作 / 这个合作值不值得做？"
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-paper)',
            color: 'var(--ink-primary)',
            fontSize: '14px',
            marginBottom: '10px',
          }}
        />

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuestion(q)}
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                border: '1px solid var(--border-hairline)',
                background: question === q ? 'var(--gold-soft)' : 'var(--bg-paper)',
                color: question === q ? 'var(--gold-primary)' : 'var(--ink-secondary)',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {q}
            </button>
          ))}
        </div>

        <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
          ② 选择起卦方式（默认「铜钱六摇」最适合新手）
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {[
            { id: 'coin' as DivMethod, label: '铜钱六摇 · 推荐', icon: Coins },
            { id: 'dayyan' as DivMethod, label: '大衍筮法', icon: Sparkles },
            { id: 'number' as DivMethod, label: '报两个数字', icon: Hash },
            { id: 'manual' as DivMethod, label: '手动指定', icon: Sliders },
          ].map((item) => {
            const Icon = item.icon;
            const active = method === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setMethod(item.id);
                  setCoinThrows([]);
                }}
                className={active ? 'btn-ink' : 'btn-gold-outline'}
                style={{ padding: '7px 12px', fontSize: '13px' }}
              >
                <Icon size={14} />
                {item.label}
              </button>
            );
          })}
        </div>

        {method === 'coin' && (
          <div style={{ background: 'var(--bg-paper)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <button className="btn-ink" onClick={throwAllCoins}>
                <Sparkles size={15} /> 懒人一键摇完六爻（3秒出结果）
              </button>
              <button className="btn-gold-outline" onClick={throwCoinOnce} disabled={coinThrows.length >= 6}>
                手动逐爻摇：第 {Math.min(coinThrows.length + 1, 6)} 爻
              </button>
              <button
                className="btn-gold-outline"
                onClick={() => {
                  setCoinThrows([]);
                  setOutcome(null);
                }}
              >
                <RotateCcw size={14} /> 重置
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: '6px' }}>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const row = coinThrows[i];
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      background: row ? 'var(--bg-card)' : 'rgba(0,0,0,0.02)',
                      border: '1px solid var(--border-hairline)',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ color: 'var(--ink-muted)' }}>第 {i + 1} 爻</span>
                    <span style={{ fontWeight: row ? 600 : 400, color: row?.changing ? 'var(--cinnabar)' : 'var(--ink-primary)' }}>
                      {row ? row.label : '待摇'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {method === 'dayyan' && (
          <div style={{ background: 'var(--bg-paper)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
              严格遵循古法「大衍之数五十，其用四十有九」概率分布（老阳 3/16、少阴 7/16、少阳 5/16、老阴 1/16），更贴合传统变爻权重。
            </p>
            <button className="btn-ink" onClick={runDayyan}>
              <Sparkles size={15} /> 执行大衍十八变成卦
            </button>
          </div>
        )}

        {method === 'number' && (
          <div style={{ background: 'var(--bg-paper)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>上卦报数</label>
                <input
                  type="number"
                  min={1}
                  value={numA}
                  onChange={(e) => setNumA(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-strong)', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>下卦报数</label>
                <input
                  type="number"
                  min={1}
                  value={numB}
                  onChange={(e) => setNumB(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-strong)', marginTop: '4px' }}
                />
              </div>
            </div>
            <button className="btn-ink" onClick={runNumberMeihua}>
              按先天数 + 当前时辰成卦
            </button>
          </div>
        )}

        {method === 'manual' && (
          <div style={{ background: 'var(--bg-paper)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
            <p style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--ink-muted)' }}>
              点击六爻切换阴阳，勾选动爻后生成推演结果：
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <HexagramGlyph
                lines={manualLines}
                changingPositions={manualChanging}
                size="lg"
                interactive
                onToggleLine={(pos) => {
                  const next = [...manualLines] as [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
                  next[pos - 1] = next[pos - 1] === 1 ? 0 : 1;
                  setManualLines(next);
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: '4px' }}>
                {[1, 2, 3, 4, 5, 6].map((p) => {
                  const checked = manualChanging.includes(p);
                  return (
                    <label key={p} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setManualChanging((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p].sort()))
                        }
                      />
                      第 {p} 爻动
                    </label>
                  );
                })}
              </div>
            </div>
            <button
              className="btn-ink"
              style={{ marginTop: '14px' }}
              onClick={() => finalizeResult(manualLines, manualChanging, '手动设定六爻')}
            >
              推演此卦断语
            </button>
          </div>
        )}
      </div>

      {/* Right Result Panel */}
      <div className="paper-card" style={{ padding: '24px' }}>
        {!outcome || !baseHex ? (
          <div style={{ height: '100%', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: 'var(--ink-muted)' }}>
            <Sparkles size={34} color="#a67c2e" style={{ marginBottom: '12px' }} />
            <div className="font-serif-sc" style={{ fontSize: '19px', color: 'var(--ink-primary)', marginBottom: '8px' }}>
              点左侧「懒人一键摇完六爻」，立刻看结果
            </div>
            <p style={{ fontSize: '13px', maxWidth: '340px', margin: '0 0 16px' }}>
              无需任何易学基础，系统会自动把结果翻译成「进 / 守 / 退 / 转」行动节奏，并给出事业、财运、感情、心态四项大白话建议。
            </p>
            <button className="btn-ink" onClick={throwAllCoins}>
              <Sparkles size={15} /> 直接帮我摇一卦看看
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <span className="gold-pill">{outcome.methodLabel}</span>
                <h3 className="font-serif-sc" style={{ margin: '8px 0 0', fontSize: '21px' }}>
                  {outcome.question}
                </h3>
              </div>
              {decision && (
                <span className="seal-badge" style={{ fontSize: '13px', padding: '5px 12px' }}>
                  {STANCE_LABELS[decision.stance]?.badge || `定调：${decision.stance}`}
                </span>
              )}
            </div>

            {decision && (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, rgba(166,124,46,0.12) 0%, rgba(250,246,236,0.95) 100%)',
                  border: '1px solid rgba(166,124,46,0.32)',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold-primary)', marginBottom: '6px' }}>
                  大白话核心结论 · {STANCE_LABELS[decision.stance]?.tip || ''}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ink-primary)', lineHeight: 1.55, marginBottom: '10px' }}>
                  {decision.divinationVerdict}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginBottom: '10px' }}>
                  <strong>时机：</strong>{decision.timing} ｜ <strong style={{ color: 'var(--cinnabar)' }}>避坑提醒：</strong>{decision.riskWarning}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '8px', fontSize: '12px' }}>
                  <div style={{ background: 'var(--jade-soft)', padding: '8px 10px', borderRadius: '8px', color: 'var(--ink-primary)' }}>
                    <strong style={{ color: 'var(--jade)' }}>宜：</strong>{decision.doList.join('、')}
                  </div>
                  <div style={{ background: 'var(--cinnabar-soft)', padding: '8px 10px', borderRadius: '8px', color: 'var(--ink-primary)' }}>
                    <strong style={{ color: 'var(--cinnabar)' }}>忌：</strong>{decision.avoidList.join('、')}
                  </div>
                </div>
              </div>
            )}

            {decision && (
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: '8px' }}>
                  不同生活场景的大白话参考
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                  {[
                    { title: '事业与工作', text: decision.scenarios.career, icon: Briefcase, color: '#24536b' },
                    { title: '财富与花钱', text: decision.scenarios.wealth, icon: Wallet, color: '#a67c2e' },
                    { title: '感情与人际', text: decision.scenarios.relationship, icon: Heart, color: '#a9372b' },
                    { title: '心态与状态', text: decision.scenarios.mindset, icon: Compass, color: '#3c6e47' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '10px',
                          background: 'var(--bg-paper)',
                          border: '1px solid var(--border-hairline)',
                          fontSize: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: item.color, marginBottom: '4px' }}>
                          <Icon size={13} />
                          {item.title}
                        </div>
                        <div style={{ color: 'var(--ink-secondary)', lineHeight: 1.55 }}>{item.text}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {outcome.focusLinePositions.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                  关键动爻特别提示
                </div>
                {outcome.focusLinePositions.map((pos) => {
                  const yao = baseHex.yao[pos - 1];
                  return (
                    <div key={pos} style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--bg-paper)', border: '1px solid var(--border-hairline)', fontSize: '13px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                        【{yao.name} · {yao.verdict}】{yao.decisionAdvice}
                      </div>
                      <div style={{ marginTop: '4px', fontSize: '12px', color: 'var(--ink-muted)' }}>
                        原典：{yao.original}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap', padding: '14px', background: 'var(--bg-paper)', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <HexagramGlyph lines={baseHex.lines} changingPositions={outcome.changingPositions} size="md" />
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>当下状态（本卦）</div>
                  <div className="font-serif-sc" style={{ fontSize: '17px', fontWeight: 700 }}>
                    第 {baseHex.id} 卦 · {baseHex.fullName}
                  </div>
                </div>
              </div>
              {changedHex && (
                <>
                  <ArrowRight size={18} color="#a67c2e" />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <HexagramGlyph lines={changedHex.lines} size="md" />
                    <div>
                      <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>变化趋势（之卦）</div>
                      <div className="font-serif-sc" style={{ fontSize: '17px', fontWeight: 700 }}>
                        第 {changedHex.id} 卦 · {changedHex.fullName}
                      </div>
                    </div>
                  </div>
                </>
              )}
              <div style={{ width: '100%', fontSize: '12px', color: 'var(--ink-muted)' }}>
                断法依据：{outcome.focusRule}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
              <button
                className="btn-ink"
                onClick={() => onOpenHexagram(baseHex.id, outcome.focusLinePositions[0])}
              >
                查看《{baseHex.name}》卦完整典籍与 6 爻精解
              </button>
              <button
                className="btn-gold-outline"
                onClick={() => {
                  onSaveNote(outcome, baseHex.fullName);
                  setSavedFlag(true);
                }}
              >
                {savedFlag ? '已存入我的手记 ✓' : '存入我的手记'}
              </button>
              <button
                className="btn-gold-outline"
                onClick={() => {
                  const linesText = [
                    `【观象台 · 决策推演结果】`,
                    `所问事项：${outcome.question}`,
                    `本卦：第 ${baseHex.id} 卦 ${baseHex.fullName}${changedHex ? ` → 变卦：${changedHex.fullName}` : ''}`,
                    decision ? `行动定调：${STANCE_LABELS[decision.stance]?.badge || decision.stance}` : '',
                    decision ? `核心建议：${decision.divinationVerdict}` : '',
                    decision ? `宜：${decision.doList.join('、')} ｜ 忌：${decision.avoidList.join('、')}` : '',
                    decision ? `事业：${decision.scenarios.career}` : '',
                  ]
                    .filter(Boolean)
                    .join('\n');
                  navigator.clipboard?.writeText(linesText);
                  setCopiedFlag(true);
                  setTimeout(() => setCopiedFlag(false), 2000);
                }}
              >
                {copiedFlag ? <Check size={14} /> : <Copy size={14} />}
                {copiedFlag ? '已复制，可直接发微信' : '复制结果发微信'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

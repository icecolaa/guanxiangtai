import React, { useState, useEffect } from 'react';
import { ArrowLeft, Bookmark, CheckCircle2, RefreshCw, Compass, ShieldAlert, Briefcase, Coins, Users, Heart } from 'lucide-react';
import { HexagramCore, HexagramDecision, YaoBit } from '../types/iching';
import { HexagramGlyph } from './HexagramGlyph';

export interface DerivedRelation {
  label: string;
  sub: string;
  hex: HexagramCore | undefined;
}

export interface StructuralLineStatus {
  pos: number;
  isRightPos: boolean; // 当位
  isCentral: boolean;  // 得中 (2 or 5)
  hasZhengYing: boolean; // 正应
}

interface HexagramDetailProps {
  hex: HexagramCore;
  decision?: HexagramDecision;
  initialFocusPos?: number;
  isStudied: boolean;
  isBookmarked: boolean;
  onToggleStudied: (id: number) => void;
  onToggleBookmark: (id: number) => void;
  onBack: () => void;
  onSelectHexagram: (id: number) => void;
  getRelations: (hex: HexagramCore) => {
    hu: HexagramCore | undefined;
    cuo: HexagramCore | undefined;
    zong: HexagramCore | undefined;
    findByLines: (lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit]) => HexagramCore | undefined;
    analyzeLines: (lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit]) => StructuralLineStatus[];
    shiPos: number;
    yingPos: number;
  };
}

export const HexagramDetail: React.FC<HexagramDetailProps> = ({
  hex,
  decision,
  initialFocusPos,
  isStudied,
  isBookmarked,
  onToggleStudied,
  onToggleBookmark,
  onBack,
  onSelectHexagram,
  getRelations,
}) => {
  const [selectedPos, setSelectedPos] = useState<number>(initialFocusPos || 1);
  const [changingPositions, setChangingPositions] = useState<number[]>([]);

  useEffect(() => {
    setSelectedPos(initialFocusPos || 1);
    setChangingPositions([]);
  }, [hex.id, initialFocusPos]);

  const rel = getRelations(hex);
  const lineAnalysis = rel.analyzeLines(hex.lines);

  const changedLines = hex.lines.map((b, i) =>
    changingPositions.includes(i + 1) ? (b === 1 ? 0 : 1) : b
  ) as [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
  const changedHex = changingPositions.length > 0 ? rel.findByLines(changedLines) : undefined;

  const activeYao = hex.yao[selectedPos - 1];
  const activeStatus = lineAnalysis[selectedPos - 1];

  const toggleChanging = (pos: number) => {
    setChangingPositions((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos].sort()
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <button className="btn-gold-outline" onClick={onBack}>
          <ArrowLeft size={16} /> 返回 64 卦矩阵
        </button>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className={isStudied ? 'btn-ink' : 'btn-gold-outline'}
            onClick={() => onToggleStudied(hex.id)}
          >
            <CheckCircle2 size={15} />
            {isStudied ? '已研读 ✓' : '标记为已研读'}
          </button>
          <button
            className={isBookmarked ? 'btn-ink' : 'btn-gold-outline'}
            onClick={() => onToggleBookmark(hex.id)}
          >
            <Bookmark size={15} />
            {isBookmarked ? '已收藏 ★' : '收藏此卦'}
          </button>
        </div>
      </div>

      {/* Hero Header */}
      <div className="paper-card" style={{ padding: '26px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '22px', flexWrap: 'wrap' }}>
          <div style={{ padding: '14px', background: 'var(--bg-paper)', borderRadius: '14px', border: '1px solid var(--border-hairline)', textAlign: 'center' }}>
            <HexagramGlyph
              lines={hex.lines}
              changingPositions={changingPositions}
              activePos={selectedPos}
              size="lg"
              interactive
              onSelectPos={(p) => setSelectedPos(p)}
            />
            <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '6px' }}>
              点击任意爻查看精解 · 世爻第 {rel.shiPos} 爻 / 应爻第 {rel.yingPos} 爻
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '210px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="gold-pill">第 {hex.id} 卦</span>
              <span className="gold-pill">{hex.upperTrigram}上{hex.lowerTrigram}下</span>
              <span className="gold-pill">{hex.palace}宫 · {hex.palaceElement}</span>
              {decision && <span className="seal-badge">定调：{decision.stance}</span>}
            </div>
            <h2 className="font-serif-sc" style={{ margin: '10px 0 6px', fontSize: '32px' }}>
              {hex.symbol} {hex.fullName}
            </h2>
            <div className="font-serif-sc" style={{ fontSize: '16px', color: 'var(--gold-primary)', fontWeight: 600 }}>
              卦辞：{hex.judgment}
            </div>
            <p style={{ margin: '10px 0 0', fontSize: '14px', color: 'var(--ink-secondary)' }}>
              {hex.summary}
            </p>
          </div>
        </div>

        {/* Classical Tuan / Xiang / Structure */}
        <div style={{ background: 'var(--bg-paper)', padding: '18px', borderRadius: '12px', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
          <div><strong>大象传：</strong>{hex.xiang}</div>
          <div><strong>彖传：</strong>{hex.tuan}</div>
          <div style={{ color: 'var(--teal-deep)', borderTop: '1px solid var(--border-hairline)', paddingTop: '8px' }}>
            <strong>结构剖析：</strong>{hex.structureNote}
          </div>
        </div>
      </div>

      {/* Module 4: 变卦 / 互错综推演实验室 */}
      <div className="paper-card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div>
            <h3 className="font-serif-sc" style={{ margin: 0, fontSize: '19px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RefreshCw size={18} color="#a67c2e" /> 变卦与互错综推演实验室
            </h3>
            <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
              勾选下方动爻，实时演算出「之卦（变卦）」，并一键对照互卦、错卦、综卦。
            </div>
          </div>
          {changingPositions.length > 0 && (
            <button className="btn-gold-outline" style={{ padding: '5px 12px', fontSize: '12px' }} onClick={() => setChangingPositions([])}>
              清空动爻
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {hex.yao.map((y) => {
            const active = changingPositions.includes(y.pos);
            return (
              <button
                key={y.pos}
                onClick={() => toggleChanging(y.pos)}
                className={active ? 'btn-ink' : 'btn-gold-outline'}
                style={{
                  padding: '6px 12px',
                  fontSize: '13px',
                  background: active ? 'var(--cinnabar)' : undefined,
                  borderColor: active ? 'var(--cinnabar)' : undefined,
                }}
              >
                {y.name}{active ? '（动）' : ''}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
          {[
            { label: '之卦（变卦）', sub: changingPositions.length ? `第 ${changingPositions.join('、')} 爻变` : '请先点选上方动爻', target: changedHex },
            { label: '互卦（内核趋势）', sub: '取二三四五爻重组', target: rel.hu },
            { label: '错卦（阴阳全反）', sub: '对立视角与反向风险', target: rel.cuo },
            { label: '综卦（颠倒换位）', sub: '对方视角与换位思考', target: rel.zong },
          ].map((card) => (
            <div
              key={card.label}
              onClick={() => card.target && onSelectHexagram(card.target.id)}
              className={card.target ? 'paper-card-hover' : undefined}
              style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'var(--bg-paper)',
                border: '1px solid var(--border-hairline)',
                cursor: card.target ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              {card.target ? (
                <>
                  <HexagramGlyph lines={card.target.lines} size="sm" />
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{card.label}</div>
                    <div className="font-serif-sc" style={{ fontSize: '16px', fontWeight: 700 }}>
                      #{card.target.id} {card.target.fullName}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--gold-primary)' }}>{card.sub}</div>
                  </div>
                </>
              ) : (
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{card.label}</div>
                  <div style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '4px' }}>{card.sub}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Module 3: 384 爻逐条精解 */}
      <div className="paper-card" style={{ padding: '24px' }}>
        <h3 className="font-serif-sc" style={{ margin: '0 0 14px', fontSize: '20px' }}>
          六爻逐条精解与爻位结构
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px' }}>
          {/* 6 yao list (top to bottom) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[...hex.yao].reverse().map((y) => {
              const st = lineAnalysis[y.pos - 1];
              const isSel = selectedPos === y.pos;
              return (
                <button
                  key={y.pos}
                  onClick={() => setSelectedPos(y.pos)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: isSel ? '1.5px solid var(--gold-primary)' : '1px solid var(--border-hairline)',
                    background: isSel ? 'var(--gold-soft)' : 'var(--bg-paper)',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span className="font-serif-sc" style={{ fontWeight: 700, fontSize: '15px', color: 'var(--ink-primary)' }}>
                        {y.name}
                      </span>
                      <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '4px', background: 'var(--bg-card)', border: '1px solid var(--border-hairline)', color: 'var(--teal-deep)' }}>
                        {y.verdict}
                      </span>
                      {rel.shiPos === y.pos && <span className="seal-badge">世</span>}
                      {rel.yingPos === y.pos && <span className="gold-pill" style={{ padding: '1px 6px', fontSize: '11px' }}>应</span>}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '4px' }}>
                      {y.original}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', fontSize: '11px', color: 'var(--ink-muted)', flexShrink: 0 }}>
                    {st?.isCentral && <span>得中</span>}
                    {st?.isRightPos && <span>当位</span>}
                    {st?.hasZhengYing && <span>正应</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active yao deep dive */}
          {activeYao && (
            <div style={{ background: 'var(--bg-paper)', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-strong)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <h4 className="font-serif-sc" style={{ margin: 0, fontSize: '22px' }}>
                  {activeYao.name} · {activeYao.verdict}
                </h4>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="gold-pill">{activeStatus?.isRightPos ? '当位（阳居阳/阴居阴）' : '不当位'}</span>
                  {activeStatus?.isCentral && <span className="gold-pill">得中（二/五中位）</span>}
                  <span className="gold-pill">{activeStatus?.hasZhengYing ? '上下有正应' : '无正应'}</span>
                </div>
              </div>

              <div className="font-serif-sc" style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-hairline)', fontSize: '15px' }}>
                <div><strong>【爻辞】</strong>{activeYao.original}</div>
                <div style={{ marginTop: '6px', color: 'var(--ink-secondary)', fontSize: '14px' }}>
                  <strong>【小象】</strong>{activeYao.xiaoxiang}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--gold-primary)', marginBottom: '4px' }}>白话精解</div>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-primary)' }}>{activeYao.interpretation}</p>
              </div>

              <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'var(--teal-soft)', border: '1px solid rgba(36,83,107,0.2)' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--teal-deep)', marginBottom: '4px' }}>现代决策启示</div>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-primary)' }}>{activeYao.decisionAdvice}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Module 6: 64 起卦断语 & 四大决策场景映射 */}
      {decision && (
        <div className="paper-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <h3 className="font-serif-sc" style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={19} color="#a67c2e" /> 决策场景映射与行动指南
              </h3>
              <p style={{ margin: '6px 0 0', fontSize: '14px', fontWeight: 600, color: 'var(--ink-primary)' }}>
                起卦断语：{decision.divinationVerdict}
              </p>
            </div>
            <span className="seal-badge">行动定调：{decision.stance}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginBottom: '14px' }}>
            <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--bg-paper)', border: '1px solid var(--border-hairline)' }}>
              <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--gold-primary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Briefcase size={15} /> 事业与创业
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>{decision.scenarios.career}</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--bg-paper)', border: '1px solid var(--border-hairline)' }}>
              <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--gold-primary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Coins size={15} /> 财务与投资
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>{decision.scenarios.wealth}</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--bg-paper)', border: '1px solid var(--border-hairline)' }}>
              <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--gold-primary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Users size={15} /> 合作与关系
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>{decision.scenarios.relationship}</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--bg-paper)', border: '1px solid var(--border-hairline)' }}>
              <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--gold-primary)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Heart size={15} /> 修身与心态
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>{decision.scenarios.mindset}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'var(--jade-soft)', fontSize: '13px' }}>
              <strong>时机判断：</strong>{decision.timing}<br />
              <strong>当下宜：</strong>{decision.doList.join(' · ')}
            </div>
            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'var(--cinnabar-soft)', fontSize: '13px' }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <ShieldAlert size={14} /> 风险警示：
              </strong>{decision.riskWarning}<br />
              <strong>当下忌：</strong>{decision.avoidList.join(' · ')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

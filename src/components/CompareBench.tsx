import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import { HexagramCore, HexagramDecision } from '../types/iching';
import { HexagramGlyph } from './HexagramGlyph';

interface CompareBenchProps {
  hexagrams: HexagramCore[];
  decisionsMap: Record<number, HexagramDecision>;
  onOpenHexagram: (id: number) => void;
}

export const CompareBench: React.FC<CompareBenchProps> = ({
  hexagrams,
  decisionsMap,
  onOpenHexagram,
}) => {
  const [labelA, setLabelA] = useState('方案 A：比如跳槽 / 主动推进');
  const [labelB, setLabelB] = useState('方案 B：比如留任 / 先稳住观察');
  const [idA, setIdA] = useState(1);
  const [idB, setIdB] = useState(52);

  const hexA = hexagrams.find((h) => h.id === idA) || hexagrams[0];
  const hexB = hexagrams.find((h) => h.id === idB) || hexagrams[1] || hexagrams[0];
  const decA = hexA ? decisionsMap[hexA.id] : undefined;
  const decB = hexB ? decisionsMap[hexB.id] : undefined;

  const randomPair = () => {
    if (hexagrams.length < 2) return;
    const a = hexagrams[Math.floor(Math.random() * hexagrams.length)].id;
    let b = hexagrams[Math.floor(Math.random() * hexagrams.length)].id;
    if (b === a) b = hexagrams[(a) % hexagrams.length].id;
    setIdA(a);
    setIdB(b);
  };

  const renderSide = (
    title: string,
    setTitle: (s: string) => void,
    hex: HexagramCore | undefined,
    dec: HexagramDecision | undefined,
    selectedId: number,
    setSelectedId: (n: number) => void
  ) => (
    <div className="paper-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{
          fontSize: '15px',
          fontWeight: 700,
          padding: '8px 12px',
          borderRadius: '10px',
          border: '1px solid var(--border-strong)',
          background: 'var(--bg-paper)',
          color: 'var(--ink-primary)',
        }}
      />
      <select
        value={selectedId}
        onChange={(e) => setSelectedId(Number(e.target.value))}
        style={{
          padding: '9px 12px',
          borderRadius: '10px',
          border: '1px solid var(--border-hairline)',
          background: 'var(--bg-card)',
          fontSize: '14px',
        }}
      >
        {hexagrams.map((h) => (
          <option key={h.id} value={h.id}>
            第 {h.id} 卦 · {h.fullName} {h.symbol}
          </option>
        ))}
      </select>

      {hex && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px', borderRadius: '12px', background: 'var(--bg-paper)' }}>
            <HexagramGlyph lines={hex.lines} size="md" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="font-serif-sc" style={{ fontSize: '20px', fontWeight: 700 }}>{hex.fullName}</span>
                {dec && <span className="seal-badge">定调：{dec.stance}</span>}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '4px' }}>
                {hex.palace}宫{hex.palaceElement} · {hex.judgment}
              </div>
            </div>
          </div>

          {dec && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div><strong>起卦断语：</strong>{dec.divinationVerdict}</div>
              <div><strong>时机窗口：</strong>{dec.timing}</div>
              <div style={{ color: 'var(--cinnabar)' }}><strong>风险警示：</strong>{dec.riskWarning}</div>
              <div style={{ background: 'var(--jade-soft)', padding: '8px 10px', borderRadius: '8px' }}>
                <strong>宜：</strong>{dec.doList.join('、')}
              </div>
              <div style={{ background: 'var(--cinnabar-soft)', padding: '8px 10px', borderRadius: '8px' }}>
                <strong>忌：</strong>{dec.avoidList.join('、')}
              </div>
            </div>
          )}

          <button className="btn-gold-outline" onClick={() => onOpenHexagram(hex.id)}>
            查看《{hex.name}》全卦精解
          </button>
        </>
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="paper-card" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Scale size={20} color="#a67c2e" />
          <div>
            <h3 className="font-serif-sc" style={{ margin: 0, fontSize: '19px' }}>纠结二选一 · 并排对比</h3>
            <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
              两个选择拿不定主意？把「方案 A」和「方案 B」分别写下来，点右侧按钮随机各抽一卦，对照看时机、宜忌和风险。
            </div>
          </div>
        </div>
        <button className="btn-ink" onClick={randomPair}>
          帮我随机抽两卦对比
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
        {renderSide(labelA, setLabelA, hexA, decA, idA, setIdA)}
        {renderSide(labelB, setLabelB, hexB, decB, idB, setIdB)}
      </div>
    </div>
  );
};

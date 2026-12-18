import React, { useState } from 'react';
import { ElementName, HexagramCore, TrigramName, YaoBit } from '../types/iching';

interface BaguaChartProps {
  hexagrams: HexagramCore[];
  onSelectHexagram: (id: number) => void;
}

interface TrigramInfo {
  name: TrigramName;
  nature: string;
  element: ElementName;
  bits: [YaoBit, YaoBit, YaoBit]; // bottom-to-top
  virtue: string;
  family: string;
  xiantianAngle: number; // degrees, 0 = top
  houtianAngle: number;
}

const TRIGRAMS: TrigramInfo[] = [
  { name: '乾', nature: '天', element: '金', bits: [1, 1, 1], virtue: '刚健', family: '父', xiantianAngle: 0, houtianAngle: 315 },
  { name: '兑', nature: '泽', element: '金', bits: [1, 1, 0], virtue: '和悦', family: '少女', xiantianAngle: 315, houtianAngle: 270 },
  { name: '离', nature: '火', element: '火', bits: [1, 0, 1], virtue: '明察', family: '中女', xiantianAngle: 270, houtianAngle: 0 },
  { name: '震', nature: '雷', element: '木', bits: [1, 0, 0], virtue: '奋动', family: '长男', xiantianAngle: 225, houtianAngle: 90 },
  { name: '巽', nature: '风', element: '木', bits: [0, 1, 1], virtue: '顺入', family: '长女', xiantianAngle: 45, houtianAngle: 135 },
  { name: '坎', nature: '水', element: '水', bits: [0, 1, 0], virtue: '险陷/智', family: '中男', xiantianAngle: 90, houtianAngle: 180 },
  { name: '艮', nature: '山', element: '土', bits: [0, 0, 1], virtue: '止定', family: '少男', xiantianAngle: 135, houtianAngle: 45 },
  { name: '坤', nature: '地', element: '土', bits: [0, 0, 0], virtue: '厚顺', family: '母', xiantianAngle: 180, houtianAngle: 225 },
];

const ELEMENT_COLOR: Record<ElementName, string> = {
  金: '#a67c2e',
  木: '#3c6e47',
  水: '#24536b',
  火: '#a9372b',
  土: '#8b6239',
};

export const BaguaChart: React.FC<BaguaChartProps> = ({ hexagrams, onSelectHexagram }) => {
  const [mode, setMode] = useState<'xiantian' | 'houtian'>('houtian');
  const [selectedTrigram, setSelectedTrigram] = useState<TrigramName>('乾');

  const activeInfo = TRIGRAMS.find((t) => t.name === selectedTrigram) || TRIGRAMS[0];
  const palaceHexagrams = hexagrams.filter((h) => h.palace === selectedTrigram);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
      <div className="paper-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 className="font-serif-sc" style={{ margin: 0, fontSize: '20px', color: 'var(--ink-primary)' }}>
              八卦方位与八宫五行图谱
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--ink-muted)' }}>
              点击任意卦象节点，查看该宫五行属性及所属八宫卦象
            </p>
          </div>
          <div style={{ display: 'inline-flex', background: 'var(--bg-paper-deep)', padding: '4px', borderRadius: '10px' }}>
            <button
              onClick={() => setMode('houtian')}
              style={{
                padding: '6px 12px',
                borderRadius: '7px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                background: mode === 'houtian' ? 'var(--bg-card)' : 'transparent',
                color: mode === 'houtian' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              }}
            >
              后天八卦（用）
            </button>
            <button
              onClick={() => setMode('xiantian')}
              style={{
                padding: '6px 12px',
                borderRadius: '7px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                background: mode === 'xiantian' ? 'var(--bg-card)' : 'transparent',
                color: mode === 'xiantian' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              }}
            >
              先天八卦（体）
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0' }}>
          <svg viewBox="0 0 360 360" style={{ width: '100%', maxWidth: '360px', height: 'auto' }}>
            <circle cx="180" cy="180" r="145" fill="none" stroke="rgba(166,124,46,0.22)" strokeWidth="1.2" strokeDasharray="4 4" />
            <circle cx="180" cy="180" r="88" fill="none" stroke="rgba(36,83,107,0.2)" strokeWidth="1" />
            {/* Center label */}
            <text x="180" y="174" textAnchor="middle" fill="#a67c2e" fontSize="16" fontWeight="700" fontFamily="Noto Serif SC, serif">
              {mode === 'houtian' ? '文王后天' : '伏羲先天'}
            </text>
            <text x="180" y="196" textAnchor="middle" fill="#8a7f6f" fontSize="12">
              {mode === 'houtian' ? '上南离 · 下北坎' : '上南乾 · 下北坤'}
            </text>

            {TRIGRAMS.map((t) => {
              const deg = mode === 'houtian' ? t.houtianAngle : t.xiantianAngle;
              const rad = ((deg - 90) * Math.PI) / 180;
              const cx = 180 + Math.cos(rad) * 124;
              const cy = 180 + Math.sin(rad) * 124;
              const isSelected = t.name === selectedTrigram;
              const elColor = ELEMENT_COLOR[t.element];

              return (
                <g
                  key={t.name}
                  onClick={() => setSelectedTrigram(t.name)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 33 : 29}
                    fill={isSelected ? elColor : '#fffdf7'}
                    stroke={elColor}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x={cx}
                    y={cy - 2}
                    textAnchor="middle"
                    fill={isSelected ? '#fff' : '#1f1c18'}
                    fontSize="16"
                    fontWeight="700"
                    fontFamily="Noto Serif SC, serif"
                  >
                    {t.name}
                  </text>
                  <text
                    x={cx}
                    y={cy + 15}
                    textAnchor="middle"
                    fill={isSelected ? 'rgba(255,255,255,0.9)' : '#8a7f6f'}
                    fontSize="11"
                  >
                    {t.nature} · {t.element}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="paper-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-hairline)', paddingBottom: '14px' }}>
          <div>
            <span className="gold-pill">{activeInfo.element}行 · {activeInfo.family}</span>
            <h3 className="font-serif-sc" style={{ margin: '8px 0 0', fontSize: '24px' }}>
              {activeInfo.name}宫（象{activeInfo.nature} · 德{activeInfo.virtue}）
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {[2, 1, 0].map((i) => (
              <div key={i} style={{ width: '54px', height: '6px', display: 'flex', justifyContent: 'space-between' }}>
                {activeInfo.bits[i] === 1 ? (
                  <div style={{ width: '100%', height: '100%', background: ELEMENT_COLOR[activeInfo.element], borderRadius: '2px' }} />
                ) : (
                  <>
                    <div style={{ width: '43%', height: '100%', background: ELEMENT_COLOR[activeInfo.element], borderRadius: '2px' }} />
                    <div style={{ width: '43%', height: '100%', background: ELEMENT_COLOR[activeInfo.element], borderRadius: '2px' }} />
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
          五行生克速览：<strong>金生水 · 水生木 · 木生火 · 火生土 · 土生金</strong>；金克木 · 木克土 · 土克水 · 水克火 · 火克金。
        </div>

        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '10px' }}>
            {activeInfo.name}宫所属卦象（{palaceHexagrams.length} 卦）：
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '10px' }}>
            {palaceHexagrams.map((h) => (
              <button
                key={h.id}
                onClick={() => onSelectHexagram(h.id)}
                className="paper-card-hover"
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-hairline)',
                  background: 'var(--bg-paper)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-serif-sc" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ink-primary)' }}>
                    {h.name}
                  </span>
                  <span style={{ fontSize: '18px', color: 'var(--gold-primary)' }}>{h.symbol}</span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  #{h.id} {h.fullName}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

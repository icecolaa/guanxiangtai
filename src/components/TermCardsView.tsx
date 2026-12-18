import React, { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { HexagramCore, TermCard } from '../types/iching';

interface TermCardsViewProps {
  terms: TermCard[];
  hexagrams: HexagramCore[];
  onOpenHexagram: (id: number) => void;
}

const CATEGORIES = ['全部', '象数基础', '爻位关系', '卦变推演', '义理心法'] as const;

export const TermCardsView: React.FC<TermCardsViewProps> = ({
  terms,
  hexagrams,
  onOpenHexagram,
}) => {
  const [cat, setCat] = useState<string>('全部');
  const [kw, setKw] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = terms.filter((t) => {
    if (cat !== '全部' && t.category !== cat) return false;
    if (kw.trim()) {
      const q = kw.trim().toLowerCase();
      return (
        t.term.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.detail.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="paper-card" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BookOpen size={20} color="#a67c2e" />
          <div>
            <h3 className="font-serif-sc" style={{ margin: 0, fontSize: '19px' }}>
              易学核心术语卡（共 {terms.length} 张）
            </h3>
            <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
              读懂当位、得中、比应、互错综等核心概念，即可看透六十四卦的决策逻辑。
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
            <input
              type="text"
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              placeholder="搜术语或释义..."
              style={{
                padding: '7px 12px 7px 30px',
                borderRadius: '999px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-paper)',
                fontSize: '13px',
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cat === c ? 'btn-ink' : 'btn-gold-outline'}
            style={{ padding: '6px 14px', fontSize: '13px', borderRadius: '999px' }}
          >
            {c}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
        {filtered.map((t) => {
          const isOpen = expandedId === t.id;
          const exHex = hexagrams.find((h) => h.id === t.exampleHexagramId);
          return (
            <div
              key={t.id}
              onClick={() => setExpandedId(isOpen ? null : t.id)}
              className="paper-card paper-card-hover"
              style={{ padding: '18px 20px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="gold-pill">{t.category}</span>
                <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{t.pinyin}</span>
              </div>
              <h4 className="font-serif-sc" style={{ margin: 0, fontSize: '20px', color: 'var(--ink-primary)' }}>
                {t.term}
              </h4>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' }}>
                {t.summary}
              </p>
              {isOpen && (
                <div style={{ marginTop: '6px', paddingTop: '10px', borderTop: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                  <div style={{ color: 'var(--ink-primary)' }}>{t.detail}</div>
                  <div style={{ padding: '8px 10px', borderRadius: '8px', background: 'var(--gold-soft)', color: 'var(--ink-primary)' }}>
                    <strong>决策用法：</strong>{t.decisionTip}
                  </div>
                  {exHex && (
                    <button
                      className="btn-gold-outline"
                      style={{ alignSelf: 'flex-start', padding: '5px 12px', fontSize: '12px' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenHexagram(exHex.id);
                      }}
                    >
                      参看代表卦：第 {exHex.id} 卦《{exHex.fullName}》
                    </button>
                  )}
                </div>
              )}
              <div style={{ fontSize: '12px', color: 'var(--gold-primary)', marginTop: 'auto' }}>
                {isOpen ? '点击收起详情' : '点击展开精解与例卦 →'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

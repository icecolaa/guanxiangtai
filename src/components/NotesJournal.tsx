import React, { useState } from 'react';
import { Bookmark, CheckCircle2, Trash2, PenLine } from 'lucide-react';
import { HexagramCore } from '../types/iching';

export interface DecisionNoteItem {
  id: string;
  createdAt: string;
  question: string;
  hexId: number;
  hexName: string;
  methodLabel: string;
  focusRule: string;
  reflection: string;
}

interface NotesJournalProps {
  hexagrams: HexagramCore[];
  studiedIds: number[];
  bookmarkedIds: number[];
  notes: DecisionNoteItem[];
  onOpenHexagram: (id: number) => void;
  onAddManualNote: (hexId: number, question: string, reflection: string) => void;
  onDeleteNote: (id: string) => void;
  onUpdateReflection: (id: string, reflection: string) => void;
}

export const NotesJournal: React.FC<NotesJournalProps> = ({
  hexagrams,
  studiedIds,
  bookmarkedIds,
  notes,
  onOpenHexagram,
  onAddManualNote,
  onDeleteNote,
  onUpdateReflection,
}) => {
  const [newHexId, setNewHexId] = useState(1);
  const [newQ, setNewQ] = useState('');
  const [newRef, setNewRef] = useState('');

  const pct = hexagrams.length > 0 ? Math.round((studiedIds.length / hexagrams.length) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        <div className="paper-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gold-primary)', fontWeight: 600, fontSize: '14px' }}>
            <CheckCircle2 size={18} /> 研读进度追踪
          </div>
          <div className="font-serif-sc" style={{ fontSize: '32px', fontWeight: 700, margin: '8px 0 4px' }}>
            {studiedIds.length} <span style={{ fontSize: '15px', color: 'var(--ink-muted)' }}>/ {hexagrams.length} 卦（{pct}%）</span>
          </div>
          <div style={{ height: '8px', background: 'var(--bg-paper-deep)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #a67c2e, #24536b)' }} />
          </div>
        </div>

        <div className="paper-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--teal-deep)', fontWeight: 600, fontSize: '14px' }}>
            <Bookmark size={18} /> 收藏常参卦象（{bookmarkedIds.length}）
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
            {bookmarkedIds.length === 0 ? (
              <span style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>暂未收藏卦象，在单卦精研台点击收藏即可固定在此。</span>
            ) : (
              bookmarkedIds.map((id) => {
                const h = hexagrams.find((x) => x.id === id);
                if (!h) return null;
                return (
                  <button
                    key={id}
                    onClick={() => onOpenHexagram(id)}
                    className="btn-gold-outline"
                    style={{ padding: '5px 12px', fontSize: '13px' }}
                  >
                    {h.symbol} #{h.id} {h.name}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Add new reflection note */}
      <div className="paper-card" style={{ padding: '22px' }}>
        <h3 className="font-serif-sc" style={{ margin: '0 0 12px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PenLine size={18} color="#a67c2e" /> 新增决策手记 / 复盘笔记
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '10px' }}>
          <select
            value={newHexId}
            onChange={(e) => setNewHexId(Number(e.target.value))}
            style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid var(--border-strong)', background: 'var(--bg-paper)' }}
          >
            {hexagrams.map((h) => (
              <option key={h.id} value={h.id}>
                第 {h.id} 卦 · {h.fullName}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newQ}
            onChange={(e) => setNewQ(e.target.value)}
            placeholder="决策背景 / 所问之事"
            style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid var(--border-strong)', background: 'var(--bg-paper)' }}
          />
        </div>
        <textarea
          rows={3}
          value={newRef}
          onChange={(e) => setNewRef(e.target.value)}
          placeholder="记录当时判断、采取的行动与事后复盘..."
          style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid var(--border-strong)', background: 'var(--bg-paper)', marginBottom: '10px', fontFamily: 'inherit' }}
        />
        <button
          className="btn-ink"
          onClick={() => {
            if (!newQ.trim() && !newRef.trim()) return;
            onAddManualNote(newHexId, newQ.trim() || '日常观象手记', newRef.trim());
            setNewQ('');
            setNewRef('');
          }}
        >
          保存至本地手记
        </button>
      </div>

      {/* Saved notes list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {notes.length === 0 ? (
          <div className="paper-card" style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: '14px' }}>
            暂无决策手记。在「智能起卦台」推演后点“记入我的决策手记”，或直接在上方新建。
          </div>
        ) : (
          notes.map((n) => (
            <div key={n.id} className="paper-card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <span className="gold-pill">{n.methodLabel}</span>
                  <span style={{ fontSize: '12px', color: 'var(--ink-muted)', marginLeft: '10px' }}>{n.createdAt}</span>
                  <h4 className="font-serif-sc" style={{ margin: '6px 0 4px', fontSize: '18px' }}>
                    {n.question} —— <button onClick={() => onOpenHexagram(n.hexId)} style={{ border: 'none', background: 'none', color: 'var(--gold-primary)', fontWeight: 700, cursor: 'pointer', fontSize: '16px', padding: 0 }}>{n.hexName}</button>
                  </h4>
                  <div style={{ fontSize: '13px', color: 'var(--teal-deep)' }}>{n.focusRule}</div>
                </div>
                <button
                  onClick={() => onDeleteNote(n.id)}
                  title="删除记录"
                  style={{ border: 'none', background: 'transparent', color: 'var(--ink-muted)', cursor: 'pointer' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea
                rows={2}
                value={n.reflection}
                onChange={(e) => onUpdateReflection(n.id, e.target.value)}
                placeholder="补充后续实际进展与复盘感悟..."
                style={{ width: '100%', marginTop: '10px', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-hairline)', background: 'var(--bg-paper)', fontSize: '13px', fontFamily: 'inherit' }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

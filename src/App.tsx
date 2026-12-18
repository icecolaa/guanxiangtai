import React, { useMemo, useState, useEffect } from 'react';
import {
  Compass,
  Grid3X3,
  Sparkles,
  Scale,
  BookOpen,
  Layers,
  PenLine,
  Search,
  Sun,
  Briefcase,
  Wallet,
  Heart,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { ALL_HEXAGRAMS, DECISIONS_MAP, ALL_TERMS } from './data';
import {
  analyzeLines,
  getHexagramId,
  getPalace,
  relations,
  zhuXi,
} from './engine/iching';
import { HexagramCore, TrigramName, YaoBit } from './types/iching';
import { TaijiEmblem } from './components/TaijiEmblem';
import { HexagramGlyph } from './components/HexagramGlyph';
import { HexagramDetail, StructuralLineStatus } from './components/HexagramDetail';
import { DivinationBench, DivinationOutcome, DivinationPreset } from './components/DivinationBench';
import { CompareBench } from './components/CompareBench';
import { TermCardsView } from './components/TermCardsView';
import { BaguaChart } from './components/BaguaChart';
import { DecisionNoteItem, NotesJournal } from './components/NotesJournal';

type TabKey = 'overview' | 'matrix' | 'divine' | 'compare' | 'terms' | 'bagua' | 'journal';

const TRIGRAM_ORDER: TrigramName[] = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

const STORAGE_KEYS = {
  studied: 'gxt_studied_ids_v1',
  bookmarks: 'gxt_bookmarked_ids_v1',
  notes: 'gxt_decision_notes_v1',
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('overview');
  const [activeHexId, setActiveHexId] = useState<number | null>(null);
  const [focusPos, setFocusPos] = useState<number | undefined>(undefined);
  const [presetRequest, setPresetRequest] = useState<DivinationPreset | undefined>(undefined);

  // Matrix filters
  const [searchKw, setSearchKw] = useState('');
  const [palaceFilter, setPalaceFilter] = useState<string>('全部');
  const [matrixMode, setMatrixMode] = useState<'grid' | 'cross'>('grid');

  // Local persistence
  const [studiedIds, setStudiedIds] = useState<number[]>(() => readLS(STORAGE_KEYS.studied, [1]));
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>(() => readLS(STORAGE_KEYS.bookmarks, [1, 15, 63]));
  const [notes, setNotes] = useState<DecisionNoteItem[]>(() => readLS(STORAGE_KEYS.notes, []));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.studied, JSON.stringify(studiedIds));
    } catch {}
  }, [studiedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedIds));
    } catch {}
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {}
  }, [notes]);

  const hexById = useMemo(() => {
    const m = new Map<number, HexagramCore>();
    for (const h of ALL_HEXAGRAMS) m.set(h.id, h);
    return m;
  }, []);

  const findHexagramByLines = (lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit]) => {
    const id = getHexagramId(lines);
    return hexById.get(id);
  };

  const computeZhuXiFocus = (
    lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit],
    changingPositions: number[]
  ) => {
    const z = zhuXi(lines, changingPositions);
    return {
      rule: z.rule,
      focusPositions: z.positions,
      useChangedJudgment: changingPositions.length >= 4,
    };
  };

  const getRelationsForDetail = (hex: HexagramCore) => {
    const rel = relations(hex.lines, []);
    const pal = getPalace(hex.lines);
    return {
      hu: hexById.get(rel.huGua),
      cuo: hexById.get(rel.cuoGua),
      zong: hexById.get(rel.zongGua),
      findByLines: findHexagramByLines,
      analyzeLines: (lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit]): StructuralLineStatus[] =>
        analyzeLines(lines).map((item) => ({
          pos: item.pos,
          isRightPos: item.dangWei,
          isCentral: item.deZhong,
          hasZhengYing: item.hasYing,
        })),
      shiPos: pal.shi,
      yingPos: pal.ying,
    };
  };

  const openHexagram = (id: number, pos?: number) => {
    setActiveHexId(id);
    setFocusPos(pos);
    setTab('matrix');
    if (!studiedIds.includes(id)) {
      setStudiedIds((prev) => [...prev, id]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startQuickDivination = (questionText: string, autoCast = true) => {
    setPresetRequest({
      question: questionText,
      autoCastToken: autoCast ? Date.now() : undefined,
    });
    setActiveHexId(null);
    setTab('divine');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleStudied = (id: number) => {
    setStudiedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleBookmark = (id: number) => {
    setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSaveDivinationNote = (outcome: DivinationOutcome, hexName: string) => {
    const item: DecisionNoteItem = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      question: outcome.question,
      hexId: outcome.baseId,
      hexName,
      methodLabel: outcome.methodLabel,
      focusRule: outcome.focusRule,
      reflection: '',
    };
    setNotes((prev) => [item, ...prev]);
  };

  const handleAddManualNote = (hexId: number, question: string, reflection: string) => {
    const hex = hexById.get(hexId);
    const item: DecisionNoteItem = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      question,
      hexId,
      hexName: hex ? hex.fullName : `第 ${hexId} 卦`,
      methodLabel: '手动记录',
      focusRule: hex ? hex.judgment : '',
      reflection,
    };
    setNotes((prev) => [item, ...prev]);
  };

  const filteredHexagrams = useMemo(() => {
    return ALL_HEXAGRAMS.filter((h) => {
      if (palaceFilter !== '全部' && h.palace !== palaceFilter) return false;
      if (searchKw.trim()) {
        const q = searchKw.trim().toLowerCase();
        const inHeader =
          String(h.id) === q ||
          h.name.toLowerCase().includes(q) ||
          h.fullName.toLowerCase().includes(q) ||
          h.judgment.toLowerCase().includes(q) ||
          h.summary.toLowerCase().includes(q);
        const inYao = h.yao.some(
          (y) =>
            y.original.toLowerCase().includes(q) ||
            y.interpretation.toLowerCase().includes(q) ||
            y.decisionAdvice.toLowerCase().includes(q)
        );
        const dec = DECISIONS_MAP[h.id];
        const inDec = dec ? dec.divinationVerdict.toLowerCase().includes(q) : false;
        return inHeader || inYao || inDec;
      }
      return true;
    });
  }, [palaceFilter, searchKw]);

  // Daily hexagram deterministic by date
  const dailyHex = useMemo(() => {
    if (ALL_HEXAGRAMS.length === 0) return undefined;
    const d = new Date();
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    const id = (seed % 64) + 1;
    return hexById.get(id) || ALL_HEXAGRAMS[0];
  }, [hexById]);

  const totalYaoCount = useMemo(
    () => ALL_HEXAGRAMS.reduce((acc, h) => acc + h.yao.length, 0),
    []
  );
  const totalWordsWan = useMemo(() => {
    let chars = 0;
    for (const h of ALL_HEXAGRAMS) {
      chars += h.judgment.length + h.tuan.length + h.xiang.length + h.summary.length + h.structureNote.length;
      for (const y of h.yao) {
        chars += y.original.length + y.xiaoxiang.length + y.interpretation.length + y.decisionAdvice.length;
      }
    }
    for (const d of Object.values(DECISIONS_MAP)) {
      chars +=
        d.divinationVerdict.length +
        d.timing.length +
        d.riskWarning.length +
        d.scenarios.career.length +
        d.scenarios.wealth.length +
        d.scenarios.relationship.length +
        d.scenarios.mindset.length;
    }
    for (const t of ALL_TERMS) {
      chars += t.term.length + t.summary.length + t.detail.length + t.decisionTip.length;
    }
    return (chars / 10000).toFixed(1);
  }, []);

  const navItems: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ size?: number }> }> = [
    { key: 'overview', label: '首页概览', icon: Compass },
    { key: 'divine', label: '一键问一卦', icon: Sparkles },
    { key: 'compare', label: '二选一对比', icon: Scale },
    { key: 'matrix', label: '64 卦百科', icon: Grid3X3 },
    { key: 'terms', label: '小白术语卡', icon: BookOpen },
    { key: 'bagua', label: '八宫图谱', icon: Layers },
    { key: 'journal', label: '我的手记', icon: PenLine },
  ];

  const activeHex = activeHexId ? hexById.get(activeHexId) : undefined;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgba(250, 246, 236, 0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div
          style={{
            maxWidth: '1220px',
            margin: '0 auto',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div
            onClick={() => {
              setTab('overview');
              setActiveHexId(null);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
          >
            <TaijiEmblem size={36} />
            <div>
              <div className="font-serif-sc" style={{ fontSize: '20px', fontWeight: 700, lineHeight: 1.1 }}>
                观象台
              </div>
              <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                《易经》决策参考与灵感工作台 · 不测风水，专治选择困难
              </div>
            </div>
          </div>

          <nav style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {navItems.map((n) => {
              const Icon = n.icon;
              const isCurrent = tab === n.key && !(n.key === 'matrix' && activeHex);
              return (
                <button
                  key={n.key}
                  onClick={() => {
                    setTab(n.key);
                    if (n.key !== 'matrix') setActiveHexId(null);
                    else setActiveHexId(null);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 13px',
                    borderRadius: '10px',
                    border: isCurrent ? '1px solid var(--gold-primary)' : '1px solid transparent',
                    background: isCurrent ? 'var(--gold-soft)' : 'transparent',
                    color: isCurrent ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                    fontWeight: isCurrent ? 700 : 500,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={15} />
                  {n.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, maxWidth: '1220px', width: '100%', margin: '0 auto', padding: '24px 20px 60px' }}>
        {tab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Hero Panel matching the reference card */}
            <section
              className="paper-card"
              style={{
                padding: '32px 28px',
                background:
                  'linear-gradient(135deg, rgba(255,253,247,0.96) 0%, rgba(246,238,219,0.92) 100%)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: '24px',
                alignItems: 'center',
              }}
            >
              <div>
                <div className="gold-pill" style={{ marginBottom: '12px' }}>
                  不测风水 · 遇事纠结时的决策灵感参谋
                </div>
                <h1
                  className="font-serif-sc"
                  style={{ margin: '0 0 12px', fontSize: 'clamp(28px, 4vw, 38px)', lineHeight: 1.25 }}
                >
                  观乎天文，<span style={{ color: 'var(--gold-primary)' }}>以察时变</span>
                </h1>
                <p style={{ margin: '0 0 18px', fontSize: '15px', color: 'var(--ink-secondary)' }}>
                  不知道怎么用？把它当成<strong>「古代决策参谋 + 白话易经百科」</strong>：遇事拿不定主意时摇一卦，直接给你<strong>进 / 守 / 退 / 转</strong>节奏和事业、花钱、感情的大白话建议。
                </p>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
                  <button className="btn-ink" onClick={() => setTab('divine')}>
                    <Sparkles size={16} /> 30 秒问一件事（零门槛）
                  </button>
                  <button className="btn-gold-outline" onClick={() => setTab('compare')}>
                    <Scale size={16} /> 两个方案二选一
                  </button>
                  <button className="btn-gold-outline" onClick={() => setTab('matrix')}>
                    <Grid3X3 size={16} /> 翻看 64 卦百科
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--ink-muted)' }}>
                  <span><strong style={{ color: 'var(--ink-primary)', fontSize: '17px' }}>{ALL_HEXAGRAMS.length}</strong> 卦白话精解</span>
                  <span><strong style={{ color: 'var(--ink-primary)', fontSize: '17px' }}>{totalYaoCount}</strong> 条爻辞建议</span>
                  <span><strong style={{ color: 'var(--ink-primary)', fontSize: '17px' }}>4</strong> 种摇卦玩法</span>
                  <span><strong style={{ color: 'var(--gold-primary)', fontSize: '17px' }}>{studiedIds.length}</strong> 已读</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                <TaijiEmblem size={136} spin />
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)', textAlign: 'center', maxWidth: '260px' }}>
                  不看晦涩古文也能玩：点下面任意纠结场景，1 秒自动出卦看大白话建议
                </div>
              </div>
            </section>

            {/* Beginner Quick Scenario Cards */}
            <section className="paper-card" style={{ padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                <div>
                  <h2 className="font-serif-sc" style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <HelpCircle size={19} color="#a67c2e" />
                    不知道怎么玩？选一个你最近纠结的事，点一下直接出结果
                  </h2>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                  点击下方卡片自动帮你摇一卦，不用自己懂规则
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: '12px' }}>
                {[
                  {
                    title: '工作与前途抉择',
                    desc: '最近要不要跳槽、接新项目或换方向？',
                    icon: Briefcase,
                    color: '#24536b',
                    action: () => startQuickDivination('最近要不要换工作 / 接这个新项目？', true),
                  },
                  {
                    title: '花钱 / 投资 / 合作',
                    desc: '这笔钱值不值得花？这个合作靠谱吗？',
                    icon: Wallet,
                    color: '#a67c2e',
                    action: () => startQuickDivination('这个合作或花钱决定值不值得推进？', true),
                  },
                  {
                    title: '感情与人际关系',
                    desc: '这段关系该主动推进，还是先缓一缓？',
                    icon: Heart,
                    color: '#a9372b',
                    action: () => startQuickDivination('这段关系接下来适合主动还是先缓一缓？', true),
                  },
                  {
                    title: '两难问题二选一',
                    desc: 'A 方案还是 B 方案？并排对照看时机。',
                    icon: Scale,
                    color: '#3c6e47',
                    action: () => {
                      setTab('compare');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    },
                  },
                  {
                    title: '测测今日运势与避坑',
                    desc: '不写具体问题也行，看看今天宜做什么。',
                    icon: Sun,
                    color: '#a67c2e',
                    action: () => startQuickDivination('今天整体运势和需要避坑的提醒？', true),
                  },
                ].map((sc) => {
                  const Icon = sc.icon;
                  return (
                    <div
                      key={sc.title}
                      onClick={sc.action}
                      className="paper-card paper-card-hover"
                      style={{
                        padding: '15px',
                        cursor: 'pointer',
                        background: 'var(--bg-paper)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px', color: sc.color, marginBottom: '6px' }}>
                          <Icon size={17} />
                          {sc.title}
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                          {sc.desc}
                        </div>
                      </div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: 'var(--gold-primary)' }}>
                        点此直接体验 <ArrowRight size={13} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: '14px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: 'var(--gold-soft)',
                  display: 'flex',
                  gap: '16px',
                  flexWrap: 'wrap',
                  fontSize: '13px',
                  color: 'var(--ink-primary)',
                }}
              >
                <span><strong>极简 3 步玩法：</strong></span>
                <span>① 点上面任意场景（或自己写困惑）</span>
                <span>→ ② 点「懒人一键摇完六爻」</span>
                <span>→ ③ 直接看「进/守/退/转」大白话建议</span>
              </div>
            </section>

            {/* 6 Metric Tiles matching reference card */}
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px' }}>
              {[
                { num: String(ALL_HEXAGRAMS.length), unit: '卦全覆盖', onClick: () => setTab('matrix') },
                { num: String(totalYaoCount), unit: '爻逐条精解', onClick: () => setTab('matrix') },
                { num: `${totalWordsWan}万`, unit: '字深度内容', onClick: () => setTab('matrix') },
                { num: '11', unit: '功能模块', onClick: () => setTab('divine') },
                { num: String(ALL_TERMS.length), unit: '张术语卡', onClick: () => setTab('terms') },
                { num: String(Object.keys(DECISIONS_MAP).length), unit: '条起卦断语', onClick: () => setTab('divine') },
              ].map((m) => (
                <div
                  key={m.unit}
                  onClick={m.onClick}
                  className="paper-card paper-card-hover"
                  style={{ padding: '20px 16px', textAlign: 'center', cursor: 'pointer' }}
                >
                  <div className="font-serif-sc" style={{ fontSize: '30px', fontWeight: 700, color: 'var(--gold-primary)' }}>
                    {m.num}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '4px' }}>
                    {m.unit}
                  </div>
                </div>
              ))}
            </section>

            {/* Daily Hexagram + Quick Entry */}
            {dailyHex && (
              <section className="paper-card" style={{ padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                  <div style={{ padding: '12px', background: 'var(--bg-paper)', borderRadius: '12px', border: '1px solid var(--border-hairline)' }}>
                    <HexagramGlyph lines={dailyHex.lines} size="md" />
                  </div>
                  <div>
                    <div className="gold-pill" style={{ marginBottom: '6px' }}>
                      <Sun size={13} /> 今日观象指引
                    </div>
                    <h3 className="font-serif-sc" style={{ margin: '0 0 4px', fontSize: '22px' }}>
                      第 {dailyHex.id} 卦 · {dailyHex.fullName} {dailyHex.symbol}
                    </h3>
                    <div style={{ fontSize: '13px', color: 'var(--gold-primary)', fontWeight: 600 }}>
                      {dailyHex.xiang}
                    </div>
                  </div>
                </div>
                <div>
                  <p style={{ margin: '0 0 10px', fontSize: '14px', color: 'var(--ink-secondary)' }}>
                    {DECISIONS_MAP[dailyHex.id]?.divinationVerdict || dailyHex.summary}
                  </p>
                  {DECISIONS_MAP[dailyHex.id] && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '12px', marginBottom: '12px' }}>
                      <span style={{ background: 'var(--jade-soft)', color: 'var(--jade)', padding: '3px 10px', borderRadius: '999px', fontWeight: 600 }}>
                        宜：{DECISIONS_MAP[dailyHex.id].doList.slice(0, 2).join('、')}
                      </span>
                      <span style={{ background: 'var(--cinnabar-soft)', color: 'var(--cinnabar)', padding: '3px 10px', borderRadius: '999px', fontWeight: 600 }}>
                        忌：{DECISIONS_MAP[dailyHex.id].avoidList.slice(0, 2).join('、')}
                      </span>
                    </div>
                  )}
                  <button className="btn-gold-outline" onClick={() => openHexagram(dailyHex.id)}>
                    查看今日大白话详情 →
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        {tab === 'matrix' && activeHex && (
          <HexagramDetail
            hex={activeHex}
            decision={DECISIONS_MAP[activeHex.id]}
            initialFocusPos={focusPos}
            isStudied={studiedIds.includes(activeHex.id)}
            isBookmarked={bookmarkedIds.includes(activeHex.id)}
            onToggleStudied={toggleStudied}
            onToggleBookmark={toggleBookmark}
            onBack={() => setActiveHexId(null)}
            onSelectHexagram={(id) => openHexagram(id)}
            getRelations={getRelationsForDetail}
          />
        )}

        {tab === 'matrix' && !activeHex && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="paper-card" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
                  <input
                    type="text"
                    value={searchKw}
                    onChange={(e) => setSearchKw(e.target.value)}
                    placeholder="搜卦名、卦号、经文或决策词..."
                    style={{
                      padding: '8px 14px 8px 34px',
                      borderRadius: '999px',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-paper)',
                      fontSize: '13px',
                      width: '240px',
                    }}
                  />
                </div>
                <select
                  value={palaceFilter}
                  onChange={(e) => setPalaceFilter(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: '999px', border: '1px solid var(--border-strong)', background: 'var(--bg-paper)', fontSize: '13px' }}
                >
                  <option value="全部">全部八宫</option>
                  {TRIGRAM_ORDER.map((t) => (
                    <option key={t} value={t}>{t}宫</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'inline-flex', background: 'var(--bg-paper-deep)', padding: '4px', borderRadius: '10px' }}>
                <button
                  onClick={() => setMatrixMode('grid')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '7px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600,
                    background: matrixMode === 'grid' ? 'var(--bg-card)' : 'transparent',
                  }}
                >
                  全景卡片视图（{filteredHexagrams.length}）
                </button>
                <button
                  onClick={() => setMatrixMode('cross')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '7px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600,
                    background: matrixMode === 'cross' ? 'var(--bg-card)' : 'transparent',
                  }}
                >
                  8×8 上下卦矩阵
                </button>
              </div>
            </div>

            {matrixMode === 'grid' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))', gap: '14px' }}>
                {filteredHexagrams.map((h) => {
                  const dec = DECISIONS_MAP[h.id];
                  const done = studiedIds.includes(h.id);
                  return (
                    <div
                      key={h.id}
                      onClick={() => openHexagram(h.id)}
                      className="paper-card paper-card-hover"
                      style={{ padding: '16px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '10px' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                          #{h.id} · {h.palace}宫{h.palaceElement}
                        </span>
                        {dec && <span className="seal-badge">{dec.stance}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <HexagramGlyph lines={h.lines} size="sm" />
                        <div>
                          <div className="font-serif-sc" style={{ fontSize: '20px', fontWeight: 700 }}>
                            {h.name}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}>
                            {h.fullName}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--ink-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {dec?.divinationVerdict || h.judgment}
                      </div>
                      {done && (
                        <div style={{ fontSize: '11px', color: 'var(--jade)', fontWeight: 600 }}>✓ 已研读</div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="paper-card" style={{ padding: '18px', overflowX: 'auto' }}>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginBottom: '10px' }}>
                  纵向为「上卦（外卦）」，横向为「下卦（内卦）」，点击交叉格直达该卦精研台。
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px', textAlign: 'center' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '8px', fontSize: '12px', color: 'var(--ink-muted)', borderBottom: '1px solid var(--border-strong)' }}>上 \ 下</th>
                      {TRIGRAM_ORDER.map((lo) => (
                        <th key={lo} style={{ padding: '8px', fontSize: '14px', fontFamily: 'var(--font-serif)', borderBottom: '1px solid var(--border-strong)' }}>
                          {lo}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {TRIGRAM_ORDER.map((up) => (
                      <tr key={up}>
                        <th style={{ padding: '8px', fontSize: '14px', fontFamily: 'var(--font-serif)', borderRight: '1px solid var(--border-strong)' }}>
                          {up}
                        </th>
                        {TRIGRAM_ORDER.map((lo) => {
                          const match = ALL_HEXAGRAMS.find(
                            (h) => h.upperTrigram === up && h.lowerTrigram === lo
                          );
                          return (
                            <td
                              key={`${up}_${lo}`}
                              onClick={() => match && openHexagram(match.id)}
                              style={{
                                padding: '8px 4px',
                                border: '1px solid var(--border-hairline)',
                                cursor: match ? 'pointer' : 'default',
                                background: match && studiedIds.includes(match.id) ? 'var(--gold-soft)' : 'transparent',
                              }}
                            >
                              {match ? (
                                <div>
                                  <div style={{ fontSize: '18px', color: 'var(--gold-primary)' }}>{match.symbol}</div>
                                  <div className="font-serif-sc" style={{ fontSize: '13px', fontWeight: 700 }}>{match.name}</div>
                                  <div style={{ fontSize: '10px', color: 'var(--ink-muted)' }}>#{match.id}</div>
                                </div>
                              ) : (
                                <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'divine' && (
          <DivinationBench
            hexagrams={ALL_HEXAGRAMS}
            decisionsMap={DECISIONS_MAP}
            presetRequest={presetRequest}
            findHexagramByLines={findHexagramByLines}
            computeZhuXiFocus={computeZhuXiFocus}
            onOpenHexagram={(id, pos) => openHexagram(id, pos)}
            onSaveNote={handleSaveDivinationNote}
          />
        )}

        {tab === 'compare' && (
          <CompareBench
            hexagrams={ALL_HEXAGRAMS}
            decisionsMap={DECISIONS_MAP}
            onOpenHexagram={(id) => openHexagram(id)}
          />
        )}

        {tab === 'terms' && (
          <TermCardsView
            terms={ALL_TERMS}
            hexagrams={ALL_HEXAGRAMS}
            onOpenHexagram={(id) => openHexagram(id)}
          />
        )}

        {tab === 'bagua' && (
          <BaguaChart
            hexagrams={ALL_HEXAGRAMS}
            onSelectHexagram={(id) => openHexagram(id)}
          />
        )}

        {tab === 'journal' && (
          <NotesJournal
            hexagrams={ALL_HEXAGRAMS}
            studiedIds={studiedIds}
            bookmarkedIds={bookmarkedIds}
            notes={notes}
            onOpenHexagram={(id) => openHexagram(id)}
            onAddManualNote={handleAddManualNote}
            onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
            onUpdateReflection={(id, reflection) =>
              setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, reflection } : n)))
            }
          />
        )}
      </main>

      <footer style={{ borderTop: '1px solid var(--border-hairline)', padding: '18px 20px', textAlign: 'center', fontSize: '12px', color: 'var(--ink-muted)' }}>
        观象台 · 易经可视化决策工作台 ｜ 64 卦 · 384 爻 · 八宫五行 · 智能起卦 · 术语卡 · 协同共建
      </footer>
    </div>
  );
}

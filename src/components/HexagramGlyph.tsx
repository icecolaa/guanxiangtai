import React from 'react';
import { YaoBit } from '../types/iching';

interface HexagramGlyphProps {
  lines: [YaoBit, YaoBit, YaoBit, YaoBit, YaoBit, YaoBit];
  changingPositions?: number[]; // 1..6
  activePos?: number | null;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onSelectPos?: (pos: number) => void;
  onToggleLine?: (pos: number) => void;
}

const SIZE_MAP = {
  sm: { width: 44, height: 4, gap: 4, breakGap: 7 },
  md: { width: 88, height: 7, gap: 6, breakGap: 14 },
  lg: { width: 156, height: 11, gap: 9, breakGap: 24 },
};

export const HexagramGlyph: React.FC<HexagramGlyphProps> = ({
  lines,
  changingPositions = [],
  activePos = null,
  size = 'md',
  interactive = false,
  onSelectPos,
  onToggleLine,
}) => {
  const cfg = SIZE_MAP[size];
  // Render top-to-bottom (pos 6 down to pos 1)
  const indices = [5, 4, 3, 2, 1, 0];

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        gap: `${cfg.gap}px`,
        padding: size === 'lg' ? '10px 14px' : '2px',
        borderRadius: '10px',
      }}
      aria-label="六爻卦象"
    >
      {indices.map((idx) => {
        const pos = idx + 1;
        const bit = lines[idx];
        const isChanging = changingPositions.includes(pos);
        const isActive = activePos === pos;
        const color = isChanging
          ? '#a9372b'
          : isActive
          ? '#a67c2e'
          : '#24201b';

        const handleClick = () => {
          if (onToggleLine) onToggleLine(pos);
          if (onSelectPos) onSelectPos(pos);
        };

        return (
          <div
            key={pos}
            onClick={interactive ? handleClick : undefined}
            title={interactive ? `第 ${pos} 爻（点击查看/切换）` : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: interactive ? 'pointer' : 'default',
              padding: interactive ? '2px 4px' : 0,
              borderRadius: '4px',
              background: isActive ? 'rgba(166, 124, 46, 0.14)' : 'transparent',
              transition: 'background 0.15s ease',
            }}
          >
            {bit === 1 ? (
              <div
                style={{
                  width: `${cfg.width}px`,
                  height: `${cfg.height}px`,
                  borderRadius: '2px',
                  backgroundColor: color,
                  transition: 'all 0.2s ease',
                }}
              />
            ) : (
              <div
                style={{
                  width: `${cfg.width}px`,
                  height: `${cfg.height}px`,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    width: `${(cfg.width - cfg.breakGap) / 2}px`,
                    height: '100%',
                    borderRadius: '2px',
                    backgroundColor: color,
                    transition: 'all 0.2s ease',
                  }}
                />
                <div
                  style={{
                    width: `${(cfg.width - cfg.breakGap) / 2}px`,
                    height: '100%',
                    borderRadius: '2px',
                    backgroundColor: color,
                    transition: 'all 0.2s ease',
                  }}
                />
              </div>
            )}
            {size === 'lg' && isChanging && (
              <span
                style={{
                  fontSize: '11px',
                  color: '#a9372b',
                  fontWeight: 700,
                  marginLeft: '4px',
                }}
              >
                动
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

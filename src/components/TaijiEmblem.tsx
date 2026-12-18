import React from 'react';

interface TaijiEmblemProps {
  size?: number;
  spin?: boolean;
}

export const TaijiEmblem: React.FC<TaijiEmblemProps> = ({ size = 84, spin = false }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={spin ? 'taiji-slow' : undefined}
      style={{ display: 'block', flexShrink: 0 }}
      aria-label="观象台太极徽记"
    >
      <defs>
        <linearGradient id="gxGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c5963c" />
          <stop offset="100%" stopColor="#8d651d" />
        </linearGradient>
        <linearGradient id="gxTeal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2e6783" />
          <stop offset="100%" stopColor="#1b4154" />
        </linearGradient>
      </defs>
      {/* Outer hair ring */}
      <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(166,124,46,0.35)" strokeWidth="1.2" />
      {/* Gold half (Yang) */}
      <circle cx="50" cy="50" r="44" fill="url(#gxGold)" />
      {/* Teal half (Yin) */}
      <path
        d="M 50 6 A 44 44 0 0 1 50 94 A 22 22 0 0 1 50 50 A 22 22 0 0 0 50 6 Z"
        fill="url(#gxTeal)"
      />
      {/* Eyes */}
      <circle cx="50" cy="28" r="6" fill="url(#gxTeal)" />
      <circle cx="50" cy="72" r="6" fill="url(#gxGold)" />
    </svg>
  );
};

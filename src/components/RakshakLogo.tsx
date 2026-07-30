import React from 'react';

interface RakshakLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
}

export const RakshakLogo: React.FC<RakshakLogoProps> = ({ size = 'lg', className = '' }) => {
  const sizeMap = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24 sm:w-28 sm:h-28',
    xl: 'w-32 h-32 sm:w-40 sm:h-40',
    hero: 'w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64',
  };

  return (
    <div className={`relative flex items-center justify-center shrink-0 rounded-full ${sizeMap[size]} group cursor-pointer ${className}`}>
      {/* Outer Glowing Radial Orb Background */}
      <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-cyan-500/30 via-emerald-500/30 to-amber-400/30 blur-xl group-hover:scale-110 transition-transform duration-700 animate-pulse"></div>

      {/* Main Rounded Emblem Container */}
      <div className="relative w-full h-full rounded-full p-1.5 flex items-center justify-center overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.45)] bg-slate-950/90 border-2 border-amber-400/50">
        <svg
          viewBox="0 0 240 240"
          className="w-full h-full transition-transform duration-500 group-hover:scale-105"
        >
          <defs>
            {/* Rich Metallic Gold Gradient */}
            <linearGradient id="goldMetallic" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="25%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#d97706" />
              <stop offset="75%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>

            {/* Dark Royal Blue Background Gradient */}
            <radialGradient id="spaceBlueBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0a192f" />
              <stop offset="60%" stopColor="#030712" />
              <stop offset="100%" stopColor="#02040a" />
            </radialGradient>

            {/* Glowing Emerald-Teal Metallic Shield Texture */}
            <linearGradient id="emeraldShieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="30%" stopColor="#042f2e" />
              <stop offset="70%" stopColor="#022c22" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>

            {/* Serpentine Cyan Neon Gradient */}
            <linearGradient id="cyanNeonSerpentine" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="30%" stopColor="#06b6d4" />
              <stop offset="70%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#67e8f9" />
            </linearGradient>

            {/* Gold Bevel Edge */}
            <linearGradient id="goldBevel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>

            {/* Neon Glow Filter */}
            <filter id="cyanGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>

            {/* High Contrast Drop Shadow */}
            <filter id="heavyShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#000000" floodOpacity="0.95"/>
            </filter>
          </defs>

          {/* Deep Royal Blue Canvas Base */}
          <circle cx="120" cy="120" r="116" fill="url(#spaceBlueBg)" stroke="url(#goldMetallic)" strokeWidth="3" />

          {/* Concentric Decorative Rings */}
          <circle cx="120" cy="120" r="110" fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.3" strokeDasharray="8 4" />
          <circle cx="120" cy="120" r="104" fill="none" stroke="url(#goldMetallic)" strokeWidth="1.5" opacity="0.6" />

          {/* Intricate Sacred Geometry Mandala Pattern */}
          <g opacity="0.35" stroke="url(#goldMetallic)" strokeWidth="1" fill="none">
            <circle cx="120" cy="120" r="96" />
            {/* 12-Point Mandala Star Frame */}
            <polygon points="120,24 168,37 203,72 216,120 203,168 168,203 120,216 72,203 37,168 24,120 37,72 72,37" />
            <polygon points="120,24 216,120 120,216 24,120" />
            <polygon points="188,52 188,188 52,188 52,52" />
            <circle cx="120" cy="120" r="76" stroke="#06b6d4" strokeWidth="1" strokeDasharray="3 3" />
          </g>

          {/* Outer Glowing Golden Orb Circle */}
          <circle cx="120" cy="120" r="98" fill="none" stroke="url(#goldMetallic)" strokeWidth="2.5" filter="url(#cyanGlow)" />

          {/* Main Metallic Dark Emerald Shield */}
          <g filter="url(#heavyShadow)">
            {/* Outer Bevel Shadow Edge */}
            <path
              d="M 120,38 C 172,38 196,54 196,104 C 196,162 146,198 120,210 C 94,198 44,162 44,104 C 44,54 68,38 120,38 Z"
              fill="url(#goldBevel)"
            />
            {/* Inner Metallic Shield Body */}
            <path
              d="M 120,43 C 167,43 189,58 189,104 C 189,157 142,191 120,202 C 98,191 51,157 51,104 C 51,58 73,43 120,43 Z"
              fill="url(#emeraldShieldGrad)"
              stroke="#042f2e"
              strokeWidth="2"
            />
            {/* Inner Bevel Dashed Golden Frame */}
            <path
              d="M 120,50 C 160,50 179,64 179,104 C 179,150 138,181 120,191 C 102,181 61,150 61,104 C 61,64 80,50 120,50 Z"
              fill="none"
              stroke="url(#goldMetallic)"
              strokeWidth="1.5"
              strokeDasharray="5 3"
              opacity="0.7"
            />
          </g>

          {/* Floating Security & Wealth Elements Inside Shield */}
          {/* Top Left: Stack of Gold Coins & Money Bag */}
          <g transform="translate(68, 62)" opacity="0.9">
            <ellipse cx="10" cy="16" rx="8" ry="4" fill="#d97706" />
            <ellipse cx="10" cy="12" rx="8" ry="4" fill="#f59e0b" />
            <ellipse cx="10" cy="8" rx="8" ry="4" fill="url(#goldMetallic)" />
            {/* Small Money Bag */}
            <path d="M 22,6 L 30,6 L 28,2 L 24,2 Z M 21,9 C 21,9 18,22 26,22 C 34,22 31,9 31,9 Z" fill="url(#goldMetallic)" />
            <text x="23" y="17" fill="#022c22" fontSize="8" fontWeight="black">₹</text>
          </g>

          {/* Top Right: Vault Safe */}
          <g transform="translate(148, 62)" opacity="0.9">
            <rect x="0" y="0" width="20" height="20" rx="4" fill="#042f2e" stroke="url(#goldMetallic)" strokeWidth="1.5" />
            <circle cx="10" cy="10" r="5" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="14" cy="10" r="1.5" fill="#fef08a" />
          </g>

          {/* Middle Right: Security Key & Document */}
          <g transform="translate(154, 112)" opacity="0.85">
            <rect x="0" y="0" width="12" height="15" rx="1" fill="none" stroke="#a7f3d0" strokeWidth="1" />
            <line x1="3" y1="4" x2="9" y2="4" stroke="#a7f3d0" strokeWidth="1" />
            <line x1="3" y1="8" x2="7" y2="8" stroke="#a7f3d0" strokeWidth="1" />
            {/* Key */}
            <circle cx="6" cy="22" r="3.5" fill="none" stroke="url(#goldMetallic)" strokeWidth="1.5" />
            <line x1="6" y1="18.5" x2="6" y2="12" stroke="url(#goldMetallic)" strokeWidth="1.5" />
          </g>

          {/* Floating Currency Symbols */}
          <text x="64" y="122" fill="#34d399" fontSize="13" fontWeight="900" opacity="0.8">₹</text>
          <text x="90" y="180" fill="#38bdf8" fontSize="12" fontWeight="900" opacity="0.8">$</text>

          {/* Centerpiece: Glowing Cyan Serpentine 'R' Crest with Twin Curling Bottom Tails */}
          {/* Outer Neon Glow Path */}
          <path
            d="M 88,140 C 80,154 96,158 102,140 L 102,88 C 102,70 125,68 140,68 C 160,68 165,86 156,98 C 148,108 128,107 102,107 M 114,107 C 128,118 142,132 156,148 C 165,157 172,148 163,141"
            fill="none"
            stroke="url(#cyanNeonSerpentine)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#cyanGlow)"
          />

          {/* Inner Highlight Core Tube */}
          <path
            d="M 88,140 C 80,154 96,158 102,140 L 102,88 C 102,70 125,68 140,68 C 160,68 165,86 156,98 C 148,108 128,107 102,107 M 114,107 C 128,118 142,132 156,148 C 165,157 172,148 163,141"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
          />

          {/* Glowing Serpent Nodes */}
          <circle cx="88" cy="140" r="3.5" fill="#fef08a" />
          <circle cx="140" cy="68" r="4" fill="#ffffff" />
          <circle cx="163" cy="141" r="3.5" fill="#38bdf8" />
        </svg>
      </div>
    </div>
  );
};



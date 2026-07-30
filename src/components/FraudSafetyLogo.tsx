import React from 'react';

interface FraudSafetyLogoProps {
  className?: string;
  size?: number;
}

export const FraudSafetyLogo: React.FC<FraudSafetyLogoProps> = ({ className = '', size = 180 }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Background Cyan & Silver Laser Security Aura */}
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/25 via-slate-300/20 to-emerald-500/25 rounded-full blur-3xl transform scale-150 pointer-events-none" />

      <svg
        width={size}
        height={size}
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-[0_12px_35px_rgba(6,182,212,0.4)] transition-transform duration-300 hover:scale-105"
      >
        <defs>
          {/* Metallic 3D Gradients */}
          <linearGradient id="metalRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="25%" stopColor="#06b6d4" />
            <stop offset="60%" stopColor="#059669" />
            <stop offset="100%" stopColor="#022c22" />
          </linearGradient>

          <linearGradient id="shieldLeftBevel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="50%" stopColor="#042f2e" />
            <stop offset="100%" stopColor="#021d1b" />
          </linearGradient>

          <linearGradient id="shieldRightBevel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="40%" stopColor="#14b8a6" />
            <stop offset="80%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>

          {/* Brilliant Shining Metallic Silver, Chrome & Platinum Gradients for 'R' Emblem */}
          <linearGradient id="rSilverBase" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="18%" stopColor="#f1f5f9" />
            <stop offset="38%" stopColor="#cbd5e1" />
            <stop offset="60%" stopColor="#94a3b8" />
            <stop offset="82%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>

          <linearGradient id="rSilverBevel" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#e2e8f0" />
            <stop offset="70%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <linearGradient id="rSpecularHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="40%" stopColor="#a5f3fc" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </linearGradient>

          {/* Filters */}
          <filter id="neonGlowHeavy" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" result="blur1" />
            <feGaussianBlur stdDeviation="2" result="blur2" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="blur2" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="rDropShadow" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="2" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.85" />
            <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#38bdf8" floodOpacity="0.5" />
          </filter>

          <filter id="starGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Futuristic Background Scanlines */}
        <line x1="10" y1="90" x2="230" y2="90" stroke="#06b6d4" strokeWidth="1" opacity="0.3" strokeDasharray="6 4" />
        <line x1="10" y1="120" x2="230" y2="120" stroke="#a5f3fc" strokeWidth="1.5" opacity="0.4" />
        <line x1="10" y1="150" x2="230" y2="150" stroke="#10b981" strokeWidth="1" opacity="0.25" strokeDasharray="8 6" />

        {/* 1. Outer Metallic Beveled Shield Body */}
        <path
          d="M 120 22 L 195 48 C 195 128 165 182 120 215 C 75 182 45 128 45 48 Z"
          fill="url(#metalRimGrad)"
          stroke="#a5f3fc"
          strokeWidth="1.5"
          filter="url(#neonGlowHeavy)"
        />

        {/* 2. Inner Shield Face - Split 3D Metallic Bevels */}
        <path
          d="M 120 32 L 48 54 C 48 124 75 174 120 204 Z"
          fill="url(#shieldLeftBevel)"
        />
        <path
          d="M 120 32 L 192 54 C 192 124 165 174 120 204 Z"
          fill="url(#shieldRightBevel)"
        />

        {/* 3. Center Metallic Seam Line */}
        <line x1="120" y1="32" x2="120" y2="204" stroke="#67e8f9" strokeWidth="1" opacity="0.6" />

        {/* 4. Inner Shield Hairline Accent Border */}
        <path
          d="M 120 40 L 182 60 C 182 120 158 164 120 192 C 82 164 58 120 58 60 Z"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1.5"
          opacity="0.6"
        />

        {/* 5. Centerpiece: Bold 3D Metallic Silver & Platinum 'R' Emblem */}
        <g filter="url(#rDropShadow)">
          {/* Base Metallic Silver 'R' Body with Even-Odd Counter Cutout */}
          <path
            d="M 92,66 H 138 C 158,66 168,80 162,100 C 156,114 140,118 126,118 L 158,158 H 136 L 108,118 H 110 V 158 H 92 Z M 110,82 V 104 H 130 C 141,104 147,96 143,88 C 139,82 130,82 118,82 Z"
            fill="url(#rSilverBase)"
            fillRule="evenodd"
            stroke="url(#rSilverBevel)"
            strokeWidth="1.5"
          />

          {/* 3D Inner Specular Light Stroke overlay for bevel depth */}
          <path
            d="M 94,68 H 136 C 153,68 162,80 157,97 C 152,110 138,114 124,114 L 154,156 M 108,116 V 156 M 94,68 V 156"
            fill="none"
            stroke="url(#rSpecularHighlight)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* 6. Glowing Silver & Cyan Star Flare Accents */}
        <g transform="translate(156, 70)" filter="url(#starGlow)">
          <path d="M 0 -8 Q 0 0 8 0 Q 0 0 0 8 Q 0 0 -8 0 Q 0 0 0 -8 Z" fill="#ffffff" />
          <circle cx="0" cy="0" r="2.5" fill="#a5f3fc" />
        </g>

        <g transform="translate(84, 154)" filter="url(#starGlow)">
          <path d="M 0 -6 Q 0 0 6 0 Q 0 0 0 6 Q 0 0 -6 0 Q 0 0 0 -6 Z" fill="#67e8f9" />
        </g>
      </svg>
    </div>
  );
};



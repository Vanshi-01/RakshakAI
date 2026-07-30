import React from 'react';

export const RakshakHeroBanner: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`relative w-full max-w-5xl mx-auto rounded-3xl overflow-hidden border border-amber-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.9)] bg-[#070e23] ${className}`}>
      <svg
        viewBox="0 0 1200 675"
        className="w-full h-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Background Gradient */}
          <radialGradient id="bgGrad" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#112240" />
            <stop offset="50%" stopColor="#0a152d" />
            <stop offset="85%" stopColor="#050a18" />
            <stop offset="100%" stopColor="#02050e" />
          </radialGradient>

          {/* Golden Metallic Gradient */}
          <linearGradient id="goldTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="25%" stopColor="#f59e0b" />
            <stop offset="55%" stopColor="#d97706" />
            <stop offset="85%" stopColor="#92400e" />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>

          {/* Gold Shield Bevel */}
          <linearGradient id="shieldGoldBevel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="30%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#fef08a" />
          </linearGradient>

          {/* Dark Emerald Metallic Shield Body */}
          <linearGradient id="emeraldShieldBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0e5a40" />
            <stop offset="35%" stopColor="#042f2e" />
            <stop offset="70%" stopColor="#022c22" />
            <stop offset="100%" stopColor="#0a4738" />
          </linearGradient>

          {/* Cyan Neon Serpentine 'R' */}
          <linearGradient id="cyanRGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="30%" stopColor="#06b6d4" />
            <stop offset="70%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#67e8f9" />
          </linearGradient>

          {/* Glow Filters */}
          <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cyanNeonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="heavyDropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000000" floodOpacity="0.95" />
          </filter>
        </defs>

        {/* 1. Canvas Base */}
        <rect width="1200" height="675" fill="url(#bgGrad)" />

        {/* 2. Architectural Stepwell Frame Lines */}
        <g stroke="#1e293b" strokeWidth="1.5" fill="none" opacity="0.6">
          <rect x="30" y="30" width="1140" height="615" rx="16" />
          <rect x="55" y="55" width="1090" height="565" rx="12" stroke="#334155" />
          <rect x="80" y="80" width="1040" height="515" rx="8" stroke="url(#goldTextGrad)" opacity="0.25" />
        </g>

        {/* 3. Mandala Corner Lace Accents */}
        <g fill="none" stroke="#f59e0b" opacity="0.25" strokeWidth="1.2">
          {/* Top Left Corner Mandala */}
          <path d="M 30,160 C 90,160 160,90 160,30" />
          <circle cx="30" cy="30" r="100" strokeDasharray="6 3" />
          <circle cx="30" cy="30" r="130" />
          {/* Top Right Corner Mandala */}
          <path d="M 1170,160 C 1110,160 1040,90 1040,30" />
          <circle cx="1170" cy="30" r="100" strokeDasharray="6 3" />
          <circle cx="1170" cy="30" r="130" />
          {/* Bottom Left Corner Mandala */}
          <path d="M 30,515 C 90,515 160,585 160,645" />
          <circle cx="30" cy="645" r="100" strokeDasharray="6 3" />
          <circle cx="30" cy="645" r="130" />
          {/* Bottom Right Corner Mandala */}
          <path d="M 1170,515 C 1110,515 1040,585 1040,645" />
          <circle cx="1170" cy="645" r="100" strokeDasharray="6 3" />
          <circle cx="1170" cy="645" r="130" />
        </g>

        {/* 4. Center Glowing Orb & Sacred Geometry Mandala Star */}
        <g transform="translate(600, 240)">
          {/* Ambient Glow behind orb */}
          <circle cx="0" cy="0" r="210" fill="#06b6d4" opacity="0.12" filter="url(#cyanNeonGlow)" />
          <circle cx="0" cy="0" r="190" fill="#f59e0b" opacity="0.08" filter="url(#goldGlow)" />

          {/* Golden Outer Orb Ring */}
          <circle cx="0" cy="0" r="185" fill="none" stroke="url(#goldTextGrad)" strokeWidth="3" filter="url(#goldGlow)" />
          <circle cx="0" cy="0" r="176" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.5" strokeDasharray="8 4" />

          {/* Sacred Geometry Mandala Wireframe */}
          <g opacity="0.35" stroke="url(#goldTextGrad)" strokeWidth="1.2" fill="none">
            <circle cx="0" cy="0" r="160" />
            <polygon points="0,-160 80,-138 138,-80 160,0 138,80 80,138 0,160 -80,138 -138,80 -160,0 -138,-80 -80,-138" />
            <polygon points="0,-160 138,80 -138,80" />
            <polygon points="0,160 138,-80 -138,-80" />
            <polygon points="-160,0 80,-138 80,138" />
            <polygon points="160,0 -80,-138 -80,138" />
          </g>

          {/* 5. Main Metallic Dark Emerald Shield */}
          <g filter="url(#heavyDropShadow)">
            {/* Outer Bevel Shadow Edge */}
            <path
              d="M 0,-125 C 80,-125 118,-100 118,-20 C 118,70 40,122 0,140 C -40,122 -118,70 -118,-20 C -118,-100 -80,-125 0,-125 Z"
              fill="url(#shieldGoldBevel)"
            />
            {/* Inner Emerald Shield Body */}
            <path
              d="M 0,-117 C 72,-117 108,-93 108,-20 C 108,62 36,110 0,126 C -36,110 -108,62 -108,-20 C -108,-93 -72,-117 0,-117 Z"
              fill="url(#emeraldShieldBody)"
              stroke="#042f2e"
              strokeWidth="2"
            />
            {/* Inner Bevel Dashed Frame */}
            <path
              d="M 0,-107 C 62,-107 94,-85 94,-20 C 94,52 30,95 0,110 C -30,95 -94,52 -94,-20 C -94,-85 -62,-107 0,-107 Z"
              fill="none"
              stroke="url(#goldTextGrad)"
              strokeWidth="1.5"
              strokeDasharray="6 3"
              opacity="0.75"
            />
          </g>

          {/* 6. Security & Wealth Elements Inside Shield */}
          {/* Top Left: Gold Coins & Money Bag */}
          <g transform="translate(-75, -80)" opacity="0.9">
            <ellipse cx="14" cy="22" rx="12" ry="6" fill="#d97706" />
            <ellipse cx="14" cy="16" rx="12" ry="6" fill="#f59e0b" />
            <ellipse cx="14" cy="10" rx="12" ry="6" fill="url(#goldTextGrad)" />
            <path d="M 32,8 L 42,8 L 39,2 L 35,2 Z M 30,12 C 30,12 26,30 36,30 C 46,30 42,12 42,12 Z" fill="url(#goldTextGrad)" />
            <text x="32" y="24" fill="#022c22" fontSize="11" fontWeight="900">₹</text>
          </g>

          {/* Top Right: Vault Safe */}
          <g transform="translate(42, -80)" opacity="0.9">
            <rect x="0" y="0" width="28" height="28" rx="5" fill="#042f2e" stroke="url(#goldTextGrad)" strokeWidth="2" />
            <circle cx="14" cy="14" r="7" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="20" cy="14" r="2" fill="#fef08a" />
          </g>

          {/* Middle Right: Security Key & Document */}
          <g transform="translate(50, -5)" opacity="0.85">
            <rect x="0" y="0" width="16" height="20" rx="2" fill="none" stroke="#a7f3d0" strokeWidth="1.5" />
            <line x1="4" y1="5" x2="12" y2="5" stroke="#a7f3d0" strokeWidth="1.5" />
            <line x1="4" y1="10" x2="10" y2="10" stroke="#a7f3d0" strokeWidth="1.5" />
            <circle cx="8" cy="30" r="4" fill="none" stroke="url(#goldTextGrad)" strokeWidth="2" />
            <line x1="8" y1="26" x2="8" y2="16" stroke="url(#goldTextGrad)" strokeWidth="2" />
          </g>

          {/* Currency Symbols Floating */}
          <text x="-80" y="10" fill="#34d399" fontSize="18" fontWeight="900" opacity="0.8">₹</text>
          <text x="-40" y="80" fill="#38bdf8" fontSize="16" fontWeight="900" opacity="0.8">$</text>
          <text x="30" y="75" fill="#fef08a" fontSize="15" fontWeight="900" opacity="0.8">€</text>

          {/* 7. Centerpiece: Sleek Glowing Serpentine Cyan 'R' Crest */}
          <g filter="url(#cyanNeonGlow)">
            {/* Base Cyan Neon Ribbon 'R' */}
            <path
              d="M -48,28 C -58,46 -36,52 -28,28 L -28,-46 C -28,-72 5,-76 28,-76 C 58,-76 64,-48 50,-30 C 38,-15 8,-17 -28,-17 M -10,-17 C 10,0 30,22 50,45 C 64,58 74,45 60,35"
              fill="none"
              stroke="url(#cyanRGrad)"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* White Core Highlight */}
            <path
              d="M -48,28 C -58,46 -36,52 -28,28 L -28,-46 C -28,-72 5,-76 28,-76 C 58,-76 64,-48 50,-30 C 38,-15 8,-17 -28,-17 M -10,-17 C 10,0 30,22 50,45 C 64,58 74,45 60,35"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
            />
          </g>

          {/* Serpentine Glowing Terminal Nodes */}
          <circle cx="-48" cy="28" r="4.5" fill="#fef08a" filter="url(#goldGlow)" />
          <circle cx="28" cy="-76" r="5" fill="#ffffff" filter="url(#cyanNeonGlow)" />
          <circle cx="60" cy="35" r="4.5" fill="#38bdf8" filter="url(#cyanNeonGlow)" />
        </g>

        {/* 8. Text Section below Orb (Exact typography from Image 2) */}
        {/* Main Title: Rakshak Ai */}
        <text
          x="600"
          y="495"
          textAnchor="middle"
          fill="url(#goldTextGrad)"
          fontSize="82"
          fontWeight="900"
          fontFamily="Cinzel, serif, system-ui, sans-serif"
          letterSpacing="2"
          filter="url(#goldGlow)"
        >
          Rakshak Ai
        </text>

        {/* Subtitle: AI-Powered Digital Fraud Detection */}
        <text
          x="600"
          y="550"
          textAnchor="middle"
          fill="#d1d5db"
          fontSize="28"
          fontWeight="700"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="1.5"
          opacity="0.95"
        >
          AI-Powered Digital Fraud Detection
        </text>

        {/* Tagline: Secure. Guard. Shield your Assets. */}
        <text
          x="600"
          y="600"
          textAnchor="middle"
          fill="#9ca3af"
          fontSize="24"
          fontWeight="600"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="3"
          opacity="0.9"
        >
          Secure. Guard. Shield your Assets.
        </text>

        {/* Corner Sparkle accents */}
        <g fill="#fef08a" opacity="0.7">
          <polygon points="1070,550 1074,560 1084,564 1074,568 1070,578 1066,568 1056,564 1066,560" />
          <polygon points="130,550 134,560 144,564 134,568 130,578 126,568 116,564 126,560" />
        </g>
      </svg>
    </div>
  );
};

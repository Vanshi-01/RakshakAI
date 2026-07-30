import React from 'react';
import { Sliders, History, BarChart3, Home, Languages, Volume2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageCode } from '../i18n/languages';
import { cyberAudio } from '../utils/cyberAudio';
import { FraudSafetyLogo } from './FraudSafetyLogo';

export type TabType = 'home' | 'sms' | 'website' | 'upi' | 'screenshot' | 'rules' | 'history' | 'analytics';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, historyCount }) => {
  const { language, setLanguage, supportedLanguages, t } = useLanguage();

  const navItems: { id: TabType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: t.tabs.home, icon: <Home className="w-5 h-5" /> },
    { id: 'rules', label: t.tabs.rules, icon: <Sliders className="w-5 h-5" /> },
    { id: 'history', label: t.tabs.history, icon: <History className="w-5 h-5" />, badge: historyCount },
    { id: 'analytics', label: t.tabs.analytics, icon: <BarChart3 className="w-5 h-5" /> },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-2xl bg-slate-950/95 border-b border-emerald-900/40 py-5 shadow-[0_15px_35px_rgba(0,0,0,0.9)] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Top Controls Row */}
        <div className="flex items-center justify-between gap-4 text-xs">
          {/* AI Engine Status */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-xs font-bold text-white shadow-inner">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-slate-300 hidden sm:inline">Engine:</span>
            <span className="text-emerald-300 font-black">Gemini 3.6 Flash</span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Audio Alert Trigger */}
            <button
              onClick={() => {
                cyberAudio.unlockAudio();
                cyberAudio.playVerdictMusic('AUTHENTIC');
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/40 hover:border-emerald-400 hover:bg-emerald-950/60 text-emerald-300 text-xs font-black transition-all shadow-md active:scale-95"
              title="Test Verdict Audio Chime"
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Sound Alert</span>
            </button>

            {/* Language Selector */}
            <div className="relative flex items-center gap-1.5 bg-slate-900/90 border border-emerald-500/40 hover:border-emerald-400 px-3.5 py-1.5 rounded-full transition-all shadow-md">
              <Languages className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-white text-xs font-bold focus:outline-none cursor-pointer pr-1"
                aria-label={t.languageSelector}
              >
                {supportedLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white font-bold">
                    {lang.flag} {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main Title & Financial Fraud Protection Brand Header */}
        <div 
          className="relative flex flex-col items-center justify-center text-center py-6 cursor-pointer select-none group rounded-3xl bg-slate-900/60 border border-emerald-500/20 p-6 overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.1)] transition-all hover:border-emerald-500/40"
          onClick={() => setActiveTab('home')}
        >
          {/* Aesthetic Cyber Background Radial Backdrop */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/15 via-slate-950/80 to-slate-950 pointer-events-none" />
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Creative Financial & Fraud Protection Shield Logo on Top */}
          <div className="relative mb-4 transition-transform duration-300 group-hover:scale-105">
            <FraudSafetyLogo size={180} />
          </div>

          {/* Name & Tagline */}
          <h1 className="relative z-10 text-5xl sm:text-7xl md:text-8xl font-black tracking-tight text-white drop-shadow-[0_10px_35px_rgba(0,0,0,0.95)] leading-none transition-transform duration-300 group-hover:scale-[1.01]">
            Rakshak<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-emerald-400 to-cyan-300">AI</span>
          </h1>
          <p className="relative z-10 mt-2 text-xs sm:text-sm md:text-base font-extrabold text-amber-300/90 tracking-[0.25em] uppercase drop-shadow">
            AI-POWERED DIGITAL FRAUD DETECTION
          </p>
        </div>

        {/* Centered Navigation Bar - Broad, Equal-Width & Properly Space-Aligned */}
        <nav className="pt-4 border-t border-slate-800/80 max-w-4xl mx-auto w-full">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-center gap-2.5 px-6 py-3.5 sm:py-4 rounded-2xl text-sm sm:text-base md:text-lg font-black transition-all duration-300 backdrop-blur-md border w-full text-center ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 border-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.5)] scale-[1.03] z-10'
                      : 'bg-slate-900/80 border-slate-800 text-slate-200 hover:text-white hover:bg-emerald-950/60 hover:border-emerald-500/60 hover:scale-[1.02] shadow-lg'
                  }`}
                >
                  <span className={isActive ? 'text-slate-950' : 'text-emerald-400 group-hover:text-cyan-300'}>
                    {item.icon}
                  </span>
                  <span className="tracking-wide whitespace-nowrap">{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-black ml-0.5 shrink-0 ${
                      isActive ? 'bg-slate-950 text-emerald-300' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
};




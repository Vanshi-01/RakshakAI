import React, { useState, useEffect, useRef } from 'react';
import { Header, TabType } from './components/Header';
import { ApiKeyInfoBanner } from './components/ApiKeyInfoBanner';
import { HomePage } from './components/HomePage';
import { SmsScanner } from './components/SmsScanner';
import { WebsiteScanner } from './components/WebsiteScanner';
import { UpiScanner } from './components/UpiScanner';
import { ScreenshotScanner } from './components/ScreenshotScanner';
import { ClassificationResultView } from './components/ClassificationResultView';
import { RulesEngine } from './components/RulesEngine';
import { HistoryLog } from './components/HistoryLog';
import { StatsDashboard } from './components/StatsDashboard';
import { ClassificationResult, CustomRule } from './types';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { CyberBackgroundCanvas } from './components/CyberBackgroundCanvas';
import { Shield } from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [currentResult, setCurrentResult] = useState<ClassificationResult | null>(null);
  const { t } = useLanguage();

  const [history, setHistory] = useState<ClassificationResult[]>(() => {
    try {
      const saved = localStorage.getItem('rakshak_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [customRules, setCustomRules] = useState<CustomRule[]>(() => {
    try {
      const saved = localStorage.getItem('rakshak_rules');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [serverStatus, setServerStatus] = useState<{
    apiKeyConfigured: boolean;
    model: string;
    status: string;
  } | null>(null);

  // Sync history & rules to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('rakshak_history', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history to localStorage', e);
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem('rakshak_rules', JSON.stringify(customRules));
    } catch (e) {
      console.error('Failed to save custom rules to localStorage', e);
    }
  }, [customRules]);

  const mainContentRef = useRef<HTMLElement>(null);

  // Fetch status on startup
  useEffect(() => {
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => setServerStatus(data))
      .catch((err) => console.warn('Server status fetch failed:', err));
  }, []);

  const scrollToContent = () => {
    setTimeout(() => {
      if (mainContentRef.current) {
        mainContentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handleClassificationComplete = (result: ClassificationResult) => {
    setCurrentResult(result);
    setHistory((prev) => [result, ...prev]);
    scrollToContent();
  };

  const handleSelectHistoryResult = (result: ClassificationResult) => {
    setCurrentResult(result);
    scrollToContent();
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your scan activity logs?')) {
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200 flex flex-col relative overflow-x-hidden">
      {/* Dynamic Cyber Background Particle Canvas */}
      <CyberBackgroundCanvas />

      {/* Background Ambient Glow Spotlights */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[700px] h-[700px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/3 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Security Banner */}
      <ApiKeyInfoBanner serverStatus={serverStatus} />

      {/* Main Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setCurrentResult(null);
          scrollToContent();
        }}
        historyCount={history.length}
      />

      {/* Main Container Canvas */}
      <main ref={mainContentRef} id="main-content-section" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 lg:px-12 py-8 space-y-8 relative z-10 scroll-mt-6">
        {/* If a result is active, show the ClassificationResultView */}
        {currentResult ? (
          <ClassificationResultView
            result={currentResult}
            onReset={() => setCurrentResult(null)}
          />
        ) : (
          <>
            {activeTab === 'home' && <HomePage setActiveTab={setActiveTab} />}

            {activeTab === 'sms' && (
              <SmsScanner
                onClassificationComplete={handleClassificationComplete}
                customRules={customRules}
              />
            )}

            {activeTab === 'website' && (
              <WebsiteScanner
                onClassificationComplete={handleClassificationComplete}
              />
            )}

            {activeTab === 'upi' && (
              <UpiScanner
                onClassificationComplete={handleClassificationComplete}
              />
            )}

            {activeTab === 'screenshot' && (
              <ScreenshotScanner
                onClassificationComplete={handleClassificationComplete}
              />
            )}

            {activeTab === 'rules' && (
              <RulesEngine
                customRules={customRules}
                setCustomRules={setCustomRules}
              />
            )}

            {activeTab === 'history' && (
              <HistoryLog
                history={history}
                onSelectResult={handleSelectHistoryResult}
                onClearHistory={handleClearHistory}
              />
            )}

            {activeTab === 'analytics' && <StatsDashboard history={history} />}
          </>
        )}
      </main>

      {/* Footer - Dark Cinematic Theme */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-xl py-8 text-center text-sm text-slate-400 relative z-10 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-black text-white tracking-wide text-lg">
              Rakshak <span className="text-emerald-400">AI</span>
            </span>
            <span className="text-xs sm:text-sm font-semibold text-slate-400">• {t.brandSubtitle || 'Your Smart Digital Safety Companion'}</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-400">© {new Date().getFullYear()} RakshakAI. Engine powered by Gemini AI & Hybrid Scam Protection Rules.</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}


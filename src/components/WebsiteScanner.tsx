import React, { useState } from 'react';
import { Globe, AlertCircle, Copy, Check, Sparkles, X, ArrowRight, ShieldAlert, Lock, Unlock } from 'lucide-react';
import { ClassificationResult } from '../types';
import { WEBSITE_SAMPLES } from '../data/sampleMessages';
import { useLanguage } from '../context/LanguageContext';

interface WebsiteScannerProps {
  onClassificationComplete: (result: ClassificationResult) => void;
}

export const WebsiteScanner: React.FC<WebsiteScannerProps> = ({ onClassificationComplete }) => {
  const [urlInput, setUrlInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const handleAnalyze = async () => {
    if (!urlInput.trim()) {
      setError(t.scanners?.errorEmpty || 'Please enter a web URL to analyze.');
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/classify-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim(), language }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data: ClassificationResult = await response.json();
      onClassificationComplete(data);
    } catch (err: any) {
      console.error('URL Analysis error:', err);
      setError(err?.message || 'Failed to communicate with RakshakAI URL inspection server.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSample = (sampleUrl: string) => {
    setUrlInput(sampleUrl);
    setError(null);
  };

  const handleClear = () => {
    setUrlInput('');
    setError(null);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>MODULE 02</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">🌐 Website & Link Phishing Scanner</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 font-semibold">
            Detect fake bank login portals, unencrypted forms, deceptive web extensions, and credential traps.
          </p>
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900 border border-cyan-500/30 px-3.5 py-1.5 rounded-full shadow-sm">
          Domain & Security Check
        </div>
      </div>

      {/* Main Form Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800 shadow-2xl">
        {/* URL Input */}
        <div className="space-y-2">
          <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">
            Enter Web Address / URL Below
          </label>
          <div className="relative flex items-center">
            <div className="absolute left-4 text-cyan-400">
              <Globe className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="e.g. https://sbi-netbanking-secure-login.top/auth or https://onlinesbi.sbi"
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-2xl pl-12 pr-10 py-4 text-sm sm:text-base font-bold focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30 focus:outline-none transition-all shadow-inner placeholder:text-slate-500"
            />
            {urlInput && (
              <button
                onClick={handleClear}
                className="absolute right-4 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                title="Clear input"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Preset Sample Web Addresses */}
        <div className="space-y-3 pt-2">
          <div className="text-xs sm:text-sm font-extrabold text-slate-300">Click to test sample website links:</div>
          <div className="flex flex-wrap gap-2.5">
            {WEBSITE_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample.messageText)}
                className={`text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-xl border transition-all text-left shadow-md ${
                  sample.expectedVerdict === 'PHISHING'
                    ? 'bg-rose-950/80 border-rose-500/50 text-rose-200 hover:bg-rose-900/80'
                    : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200 hover:bg-emerald-900/80'
                }`}
              >
                + {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-200 text-xs sm:text-sm font-bold flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="text-xs sm:text-sm text-slate-400 font-bold">
            Inspects domain authenticity & SSL
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {urlInput && (
              <button
                onClick={handleClear}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold transition-colors"
              >
                Clear
              </button>
            )}
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !urlInput.trim()}
              className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black disabled:opacity-50 px-8 py-4 rounded-2xl text-sm sm:text-base tracking-wide transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(6,182,212,0.4)]"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Scanning Link...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Check Link Safety</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


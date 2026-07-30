import React, { useState } from 'react';
import { MessageSquare, AlertCircle, Copy, Check, RotateCcw, ShieldAlert, Sparkles, Send, X, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ClassificationResult, CustomRule } from '../types';
import { SMS_SAMPLES } from '../data/sampleMessages';
import { useLanguage } from '../context/LanguageContext';

interface SmsScannerProps {
  onClassificationComplete: (result: ClassificationResult) => void;
  customRules?: CustomRule[];
}

export const SmsScanner: React.FC<SmsScannerProps> = ({ onClassificationComplete, customRules = [] }) => {
  const [messageText, setMessageText] = useState('');
  const [senderInfo, setSenderInfo] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const handleAnalyze = async () => {
    if (!messageText.trim()) {
      setError(t.scanners?.errorEmpty || 'Please paste or type an SMS message to analyze.');
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageText: messageText.trim(),
          senderInfo: senderInfo.trim() || 'Unknown Sender',
          messageType: 'SMS',
          language,
          customRules,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data: ClassificationResult = await response.json();
      onClassificationComplete(data);
    } catch (err: any) {
      console.error('Analysis request error:', err);
      setError(err?.message || 'Failed to communicate with RakshakAI analysis server.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSample = (sampleText: string, sampleSender: string) => {
    setMessageText(sampleText);
    setSenderInfo(sampleSender);
    setError(null);
  };

  const handleClear = () => {
    setMessageText('');
    setSenderInfo('');
    setError(null);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>MODULE 01</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">📱 SMS & WhatsApp Fraud Scanner</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 font-semibold">
            Detect bank block threats, fake electricity bill warnings, job scam links, and urgent impersonation messages.
          </p>
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900 border border-emerald-500/30 px-3.5 py-1.5 rounded-full shadow-sm">
          Dual Rule + AI Inspection
        </div>
      </div>

      {/* Main Scanner Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800 shadow-2xl">
        {/* Sender Info Input */}
        <div className="space-y-2">
          <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">
            Sender Header or Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            value={senderInfo}
            onChange={(e) => setSenderInfo(e.target.value)}
            placeholder="e.g. +91 98765 43210, AD-HDFCBK, or IN-POST"
            className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-xl px-4 py-3.5 text-sm sm:text-base font-bold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 focus:outline-none transition-all shadow-inner placeholder:text-slate-500"
          />
        </div>

        {/* Message Input Box */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-slate-300">
            <span>Paste SMS or WhatsApp Text Below</span>
            <span className="text-slate-400">{messageText.length} characters</span>
          </div>
          <div className="relative">
            <textarea
              rows={5}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="e.g. 'Dear customer, your bank account will be blocked today due to pending KYC update. Click link immediately: http://sbi-kyc-update.xyz/login'"
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-2xl p-4 text-base font-bold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 focus:outline-none transition-all leading-relaxed shadow-inner placeholder:text-slate-500"
            />
            {messageText && (
              <button
                onClick={handleClear}
                className="absolute top-3 right-3 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                title="Clear text"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Example Sample Messages Buttons */}
        <div className="space-y-3 pt-2">
          <div className="text-xs sm:text-sm font-extrabold text-slate-300">Click to try a sample message:</div>
          <div className="flex flex-wrap gap-2.5">
            {SMS_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample.messageText, sample.senderInfo || '')}
                className={`text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-xl border transition-all text-left shadow-md ${
                  sample.expectedVerdict === 'PHISHING'
                    ? 'bg-rose-950/80 border-rose-500/50 text-rose-200 hover:bg-rose-900/80'
                    : sample.expectedVerdict === 'SPAM'
                    ? 'bg-amber-950/80 border-amber-500/50 text-amber-200 hover:bg-amber-900/80'
                    : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200 hover:bg-emerald-900/80'
                }`}
              >
                + {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-200 text-xs sm:text-sm font-bold flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="text-xs sm:text-sm text-slate-400 font-bold">
            Ready for instant AI evaluation
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {messageText && (
              <button
                onClick={handleClear}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold transition-colors"
              >
                Clear
              </button>
            )}
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !messageText.trim()}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black disabled:opacity-50 px-8 py-4 rounded-2xl text-sm sm:text-base tracking-wide transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(16,185,129,0.4)]"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Scanning SMS...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Analyze Message</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


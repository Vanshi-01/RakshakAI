import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, Copy, Check, ArrowLeft, Share2, Sparkles, AlertCircle, Info, Lock, Volume2, VolumeX, Music } from 'lucide-react';
import { ClassificationResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { FuturisticVisionCanvas } from './FuturisticVisionCanvas';
import { cyberAudio } from '../utils/cyberAudio';

interface ClassificationResultViewProps {
  result: ClassificationResult;
  onReset: () => void;
}

export const ClassificationResultView: React.FC<ClassificationResultViewProps> = ({ result, onReset }) => {
  const [copied, setCopied] = useState(false);
  const [isMuted, setIsMuted] = useState(cyberAudio.getMuted());
  const { t } = useLanguage();
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll smoothly to the top of the result report card itself
    if (resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // Automatically play verdict music theme and speech on result mount
    cyberAudio.playVerdictMusic(result.verdict);
  }, [result]);

  const handlePlayAudio = () => {
    cyberAudio.unlockAudio();
    cyberAudio.playVerdictMusic(result.verdict);
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    cyberAudio.setMuted(nextMute);
    if (!nextMute) {
      cyberAudio.unlockAudio();
      cyberAudio.playVerdictMusic(result.verdict);
    }
  };

  const getVerdictStyle = () => {
    switch (result.verdict) {
      case 'PHISHING':
      case 'FRAUD':
        return {
          textColor: 'text-rose-400',
          borderColor: 'border-rose-500/60',
          bgColor: 'bg-rose-950/80',
          badgeBg: 'bg-rose-900/90 text-rose-200 border-rose-500/50',
          label: `${result.verdict}`,
          glowClass: 'glow-rose',
        };
      case 'SPAM':
        return {
          textColor: 'text-amber-400',
          borderColor: 'border-amber-500/60',
          bgColor: 'bg-amber-950/80',
          badgeBg: 'bg-amber-900/90 text-amber-200 border-amber-500/50',
          label: 'SPAM',
          glowClass: 'glow-amber',
        };
      case 'SUSPICIOUS':
        return {
          textColor: 'text-cyan-400',
          borderColor: 'border-cyan-500/60',
          bgColor: 'bg-cyan-950/80',
          badgeBg: 'bg-cyan-900/90 text-cyan-200 border-cyan-500/50',
          label: 'SUSPICIOUS',
          glowClass: 'glow-indigo',
        };
      case 'AUTHENTIC':
      default:
        return {
          textColor: 'text-emerald-400',
          borderColor: 'border-emerald-500/60',
          bgColor: 'bg-emerald-950/80',
          badgeBg: 'bg-emerald-900/90 text-emerald-200 border-emerald-500/50',
          label: 'SAFE & AUTHENTIC',
          glowClass: 'glow-emerald',
        };
    }
  };

  const style = getVerdictStyle();

  const handleCopyReport = () => {
    const textReport = `🛡️ RAKSHAK.AI SECURITY ANALYSIS REPORT
========================================
Scan Target: ${result.messageType} (${result.senderInfo || 'Unknown'})
Verdict: ${result.verdict}
Risk Level: ${result.riskLevel} (${result.confidenceScore}% Confidence)
Intent: ${result.intent}

Summary:
${result.summary}

Red Flags Detected:
${result.redFlags.map((rf, idx) => `${idx + 1}. [${rf.severity.toUpperCase()}] ${rf.title}: ${rf.description}`).join('\n')}

Recommended Safety Actions:
${result.recommendedActions.map((act, idx) => `• ${act}`).join('\n')}

Generated on: ${new Date(result.timestamp).toLocaleString()}
RakshakAI Digital Fraud Protection System`;

    navigator.clipboard.writeText(textReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div ref={resultRef} id="result-report-card" className="space-y-8 max-w-4xl mx-auto animate-fade-in pt-2">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-200 hover:text-emerald-400 transition-colors bg-slate-900 border border-slate-700 hover:border-emerald-500 px-5 py-2.5 rounded-full shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span>{(t as any).results?.backButton || t.resultView?.tag || '← Back to Scanner'}</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Audio Replay Button */}
          <button
            onClick={handlePlayAudio}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-950 border border-emerald-500/50 hover:bg-emerald-900/90 rounded-full text-xs sm:text-sm font-black text-emerald-300 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] active:scale-95"
            title="Play / Replay Verdict Musical Alert Sound"
          >
            <Music className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">Play Alert Sound</span>
          </button>

          {/* Sound Toggle Button */}
          <button
            onClick={handleToggleMute}
            className="p-2.5 rounded-full bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-200 transition-colors shadow-md"
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-slate-500" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
          </button>

          <button
            onClick={handleCopyReport}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 border border-slate-700 hover:border-emerald-500 rounded-full text-xs sm:text-sm font-extrabold text-slate-200 transition-colors shadow-md"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300 font-black">{(t as any).results?.copiedText || t.resultView?.copiedText || 'Report Copied!'}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{(t as any).results?.copyReport || t.resultView?.shareReportButton || 'Copy Report'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Verdict Glass Card */}
      <div className={`glass-card rounded-3xl border-2 ${style.borderColor} p-6 sm:p-10 space-y-8 shadow-2xl ${style.glowClass}`}>
        {/* Header Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <span className={`px-4 py-1.5 text-xs sm:text-sm font-black uppercase rounded-full border ${style.badgeBg}`}>
              {result.riskLevel} RISK
            </span>
            <span className="text-sm font-extrabold text-slate-200">
              {result.confidenceScore}% {t.resultView?.confidenceLabel || 'Confidence Likelihood'}
            </span>
          </div>

          <div className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900/90 px-3.5 py-1.5 rounded-full border border-slate-800 shadow-sm">
            ID: {result.id} • {result.messageType}
          </div>
        </div>

        {/* Verdict Display */}
        <div className="space-y-2">
          <div className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.resultView?.title || 'EVALUATED VERDICT'}</div>
          <h1 className={`text-4xl sm:text-6xl font-black tracking-tight uppercase ${style.textColor} drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]`}>
            {style.label}
          </h1>
          <p className="text-sm sm:text-base font-extrabold text-slate-300">
            {t.resultView?.intentLabel || 'Recognized Intent'}: <span className="text-white font-black">{result.intent}</span>
          </p>
        </div>

        {/* Futuristic Laser Hologram Motion Canvas for Image/Screenshot analysis */}
        {result.messageType === 'SCREENSHOT' && (
          <div className="space-y-2 pt-2">
            <div className="text-xs sm:text-sm font-extrabold text-slate-200 flex items-center justify-between">
              <span>Interactive Laser Hologram Forensics</span>
              <span className="text-xs text-cyan-400 font-mono font-black">3D MOTION & HEATMAP ACTIVE</span>
            </div>
            <FuturisticVisionCanvas
              imageBase64={result.scannedImageUrl || null}
              ocrText={result.messageText}
              verdict={result.verdict}
              confidence={result.confidenceScore}
            />
          </div>
        )}

        {/* AI Analysis Summary */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-2 shadow-inner">
          <div className="text-xs sm:text-sm font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span>{t.resultView?.summaryHeading || 'ANALYSIS SUMMARY'}</span>
          </div>
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-semibold">
            {result.summary}
          </p>
        </div>

        {/* Rule Pre-Check Triggers Section */}
        {result.rulePreChecks && result.rulePreChecks.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="text-xs sm:text-sm font-black text-slate-300 uppercase tracking-wider">
              Rule Pre-Check Triggers ({result.rulePreChecks.length} Flags Triggered)
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {result.rulePreChecks.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-sm flex items-start gap-3.5 shadow-md"
                >
                  <span className={`px-2.5 py-1 text-xs font-black uppercase rounded-md shrink-0 ${
                    rule.severity === 'high' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950'
                  }`}>
                    {rule.severity}
                  </span>
                  <div>
                    <div className="font-extrabold text-white text-base">{rule.title}</div>
                    <div className="text-sm text-slate-300 mt-0.5 font-medium">{rule.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Red Flags Section */}
        {result.redFlags && result.redFlags.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="text-xs sm:text-sm font-black text-rose-400 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <span>{t.resultView?.redFlagsHeading || 'DETECTED THREAT RED FLAGS'} ({result.redFlags.length})</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.redFlags.map((flag, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-rose-950/60 border border-rose-500/40 space-y-1.5 shadow-lg">
                  <div className="text-sm font-black text-rose-200 flex items-center justify-between">
                    <span>{flag.title}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-900 border border-rose-500/50 text-rose-200 font-black uppercase">
                      {flag.severity}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-semibold">{flag.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trust Indicators Section */}
        {result.trustIndicators && result.trustIndicators.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="text-xs sm:text-sm font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>{t.resultView?.trustIndicatorsHeading || 'AUTHENTICITY TRUST INDICATORS'}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.trustIndicators.map((trust, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 space-y-1.5 shadow-lg">
                  <div className="text-sm font-black text-emerald-200">{trust.title}</div>
                  <p className="text-sm text-slate-300 leading-relaxed font-semibold">{trust.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Safety Actions */}
        <div className="space-y-4 pt-4 border-t border-slate-800">
          <div className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-400" />
            <span>{t.resultView?.recommendedActionsHeading || 'RECOMMENDED SAFETY STEPS'}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {result.recommendedActions.map((action, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-md">
                <div className="text-base font-black text-emerald-400">Step 0{idx + 1}</div>
                <p className="text-sm text-slate-200 leading-relaxed font-semibold">{action}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Original Content Highlight Box */}
        <div className="space-y-2 pt-4 border-t border-slate-800">
          <div className="text-xs font-black text-slate-400 uppercase tracking-wider">
            Scanned Content Readout
          </div>
          <div className="p-4.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-slate-200 break-words font-mono font-semibold shadow-inner">
            {result.messageText}
          </div>
        </div>

        {/* Bottom CTA Bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-400 font-bold">
            Report Timestamp: {new Date(result.timestamp).toLocaleString()}
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <button
              onClick={handleCopyReport}
              className="w-full sm:w-auto bg-slate-900/90 border border-slate-700 hover:border-emerald-500/80 text-slate-200 hover:text-white font-extrabold px-6 py-4 rounded-2xl text-sm sm:text-base tracking-wide transition-all flex items-center justify-center gap-2.5 shadow-lg hover:shadow-[0_0_20px_rgba(16,185,129,0.25)] active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-300 font-black">Report Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5 text-cyan-400" />
                  <span>Copy Report Summary</span>
                </>
              )}
            </button>
            <button
              onClick={onReset}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black px-8 py-4 rounded-2xl text-sm sm:text-base tracking-wide transition-all shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:scale-[1.02] active:scale-95"
            >
              {t.resultView?.scanAnotherButton || 'Analyze Another Content Item'} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


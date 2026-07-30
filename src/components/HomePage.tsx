import React from 'react';
import { Shield, MessageSquare, Globe, CreditCard, Image as ImageIcon, Sparkles, ArrowRight, CheckCircle2, Lock, Cpu, Activity, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { TabType } from './Header';
import { useLanguage } from '../context/LanguageContext';
import { RakshakLogo } from './RakshakLogo';

interface HomePageProps {
  setActiveTab: (tab: TabType) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ setActiveTab }) => {
  const { t } = useLanguage();

  return (
    <div className="space-y-10 py-2">
      {/* Features Grid Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <div className="text-xs font-black text-emerald-400 uppercase tracking-widest">{t.home.featuresHeader || 'SMART SCANNER TOOLS'}</div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">{t.home.quickScanners || 'Choose What You Want to Verify'}</h2>
          </div>
          <span className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900 border border-emerald-500/30 px-4 py-1.5 rounded-full shadow-sm">4 Dedicated Modules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* SMS Scanner */}
          <div 
            onClick={() => setActiveTab('sms')}
            className="group glass-card p-8 sm:p-10 rounded-3xl space-y-6 cursor-pointer glass-card-hover border border-slate-800 hover:border-emerald-500/80 shadow-2xl hover:shadow-[0_0_35px_rgba(16,185,129,0.25)] transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div className="w-16 h-16 rounded-2xl bg-emerald-950 border border-emerald-500/60 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow-[0_0_25px_rgba(16,185,129,0.4)]">
                <MessageSquare className="w-8 h-8" />
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-3.5 py-1.5 rounded-full">
                SMS & WhatsApp
              </span>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-emerald-400 transition-colors">
                {t.home.scannerSmsTitle || 'SMS Scam & Fraud Scanner'}
              </h3>
              <p className="text-base text-slate-300 leading-relaxed font-semibold">
                {t.home.scannerSmsDesc || 'Detect fake bank alerts, electricity bill cutoff warnings, job offer scams, lottery wins, and phishing SMS.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
              <span className="text-base font-black text-emerald-400 flex items-center gap-2">
                <span>Start SMS Scan</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </span>
              <span className="text-xs text-slate-400 font-extrabold">Instant AI Check</span>
            </div>
          </div>

          {/* Website Scanner */}
          <div 
            onClick={() => setActiveTab('website')}
            className="group glass-card p-8 sm:p-10 rounded-3xl space-y-6 cursor-pointer glass-card-hover border border-slate-800 hover:border-cyan-500/80 shadow-2xl hover:shadow-[0_0_35px_rgba(6,182,212,0.25)] transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div className="w-16 h-16 rounded-2xl bg-cyan-950 border border-cyan-500/60 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform shadow-[0_0_25px_rgba(6,182,212,0.4)]">
                <Globe className="w-8 h-8" />
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-cyan-400 bg-cyan-950/80 border border-cyan-500/40 px-3.5 py-1.5 rounded-full">
                URL & Link Safety
              </span>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-cyan-400 transition-colors">
                {t.home.scannerUrlTitle || 'Website & Link Checker'}
              </h3>
              <p className="text-base text-slate-300 leading-relaxed font-semibold">
                {t.home.scannerUrlDesc || 'Catch fake banking portals, lookalike e-commerce stores, brand impersonations, and dangerous download links.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
              <span className="text-base font-black text-cyan-400 flex items-center gap-2">
                <span>Check Website Link</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </span>
              <span className="text-xs text-slate-400 font-extrabold">Domain & SSL Analysis</span>
            </div>
          </div>

          {/* UPI Fraud */}
          <div 
            onClick={() => setActiveTab('upi')}
            className="group glass-card p-8 sm:p-10 rounded-3xl space-y-6 cursor-pointer glass-card-hover border border-slate-800 hover:border-indigo-500/80 shadow-2xl hover:shadow-[0_0_35px_rgba(99,102,241,0.25)] transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div className="w-16 h-16 rounded-2xl bg-indigo-950 border border-indigo-500/60 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform shadow-[0_0_25px_rgba(99,102,241,0.4)]">
                <CreditCard className="w-8 h-8" />
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-indigo-400 bg-indigo-950/80 border border-indigo-500/40 px-3.5 py-1.5 rounded-full">
                UPI & Payment Handle
              </span>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-indigo-400 transition-colors">
                {t.home.scannerUpiTitle || 'UPI Fraud & Collect Safety'}
              </h3>
              <p className="text-base text-slate-300 leading-relaxed font-semibold">
                {t.home.scannerUpiDesc || 'Protect against fake refund requests and trick QR collect requests. Remember: Entering UPI PIN ALWAYS sends money!'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
              <span className="text-base font-black text-indigo-400 flex items-center gap-2">
                <span>Verify UPI Request</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </span>
              <span className="text-xs text-slate-400 font-extrabold">Collect Request Guard</span>
            </div>
          </div>

          {/* Screenshot Fraud */}
          <div 
            onClick={() => setActiveTab('screenshot')}
            className="group glass-card p-8 sm:p-10 rounded-3xl space-y-6 cursor-pointer glass-card-hover border border-slate-800 hover:border-rose-500/80 shadow-2xl hover:shadow-[0_0_35px_rgba(244,63,94,0.25)] transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div className="w-16 h-16 rounded-2xl bg-rose-950 border border-rose-500/60 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform shadow-[0_0_25px_rgba(244,63,94,0.4)]">
                <ImageIcon className="w-8 h-8" />
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-rose-400 bg-rose-950/80 border border-rose-500/40 px-3.5 py-1.5 rounded-full">
                Receipt Forensics
              </span>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-rose-400 transition-colors">
                {t.home.scannerScreenshotTitle || 'Payment Receipt Verification'}
              </h3>
              <p className="text-base text-slate-300 leading-relaxed font-semibold">
                {t.home.scannerScreenshotDesc || 'Upload payment screenshots to detect edited font alignment, invalid UTR numbers, and fake GPay/PhonePe/Paytm receipts.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
              <span className="text-base font-black text-rose-400 flex items-center gap-2">
                <span>Scan Receipt Screenshot</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </span>
              <span className="text-xs text-slate-400 font-extrabold">Vision & Holographic OCR</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="glass-card rounded-3xl p-8 sm:p-12 space-y-8 border border-slate-800 shadow-2xl">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs font-black text-emerald-400 uppercase tracking-widest">EASY 3-STEP GUIDE</div>
          <h2 className="text-3xl sm:text-4xl font-black text-white">How RakshakAI Protects You</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3 p-6 sm:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 relative shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-slate-800 text-white font-black flex items-center justify-center text-lg border border-slate-700">
              01
            </div>
            <h3 className="text-lg font-black text-white">Paste or Upload</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-semibold">
              Copy any suspicious text message, website link, UPI handle, or attach a payment receipt image.
            </p>
          </div>

          <div className="space-y-3 p-6 sm:p-8 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 relative shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-900 text-emerald-300 font-black flex items-center justify-center text-lg border border-emerald-500/50">
              02
            </div>
            <h3 className="text-lg font-black text-white">Instant AI Inspection</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-semibold">
              Gemini AI and rule detectors evaluate threat signals, urgency traps, fake domains, and optical forgery.
            </p>
          </div>

          <div className="space-y-3 p-6 sm:p-8 rounded-2xl bg-cyan-950/60 border border-cyan-500/40 relative shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-cyan-900 text-cyan-300 font-black flex items-center justify-center text-lg border border-cyan-500/50">
              03
            </div>
            <h3 className="text-lg font-black text-white">Clear Advice & Safety Steps</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-semibold">
              Get an easy-to-read verdict (Low, Medium, High, Critical) with simple advice on what action to take next.
            </p>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="glass-card rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <div className="text-4xl sm:text-5xl font-black text-emerald-400">50,000+</div>
            <div className="text-sm text-slate-300 font-extrabold">Scams Checked</div>
          </div>

          <div className="space-y-1">
            <div className="text-4xl sm:text-5xl font-black text-teal-400">{t.home.statsDetectionRate || '99.4%'}</div>
            <div className="text-sm text-slate-300 font-extrabold">AI Accuracy Rate</div>
          </div>

          <div className="space-y-1">
            <div className="text-4xl sm:text-5xl font-black text-cyan-400">24/7</div>
            <div className="text-sm text-slate-300 font-extrabold">Real-Time Defense</div>
          </div>

          <div className="space-y-1">
            <div className="text-4xl sm:text-5xl font-black text-amber-400">{t.home.statsLanguages || '12'}</div>
            <div className="text-sm text-slate-300 font-extrabold">Indian Languages</div>
          </div>
        </div>
      </section>
    </div>
  );
};



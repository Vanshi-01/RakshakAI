import React, { useState } from 'react';
import { CreditCard, AlertTriangle, AlertCircle, Copy, Check, Sparkles, X, ShieldAlert, Key } from 'lucide-react';
import { ClassificationResult } from '../types';
import { UPI_SAMPLES } from '../data/sampleMessages';
import { useLanguage } from '../context/LanguageContext';

interface UpiScannerProps {
  onClassificationComplete: (result: ClassificationResult) => void;
}

export const UpiScanner: React.FC<UpiScannerProps> = ({ onClassificationComplete }) => {
  const [upiId, setUpiId] = useState('');
  const [paymentMessage, setPaymentMessage] = useState('');
  const [amount, setAmount] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const handleAnalyze = async () => {
    if (!upiId.trim() && !paymentMessage.trim()) {
      setError(t.scanners?.errorEmpty || 'Please enter a UPI ID or payment request details.');
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/classify-upi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          upiId: upiId.trim(),
          paymentMessage: paymentMessage.trim(),
          amount: amount.trim(),
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data: ClassificationResult = await response.json();
      onClassificationComplete(data);
    } catch (err: any) {
      console.error('UPI Analysis error:', err);
      setError(err?.message || 'Failed to communicate with RakshakAI UPI inspection server.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSample = (sampleUpi: string, sampleMsg: string) => {
    setUpiId(sampleUpi);
    setPaymentMessage(sampleMsg);
    setError(null);
  };

  const handleClear = () => {
    setUpiId('');
    setPaymentMessage('');
    setAmount('');
    setError(null);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-indigo-400" />
            <span>MODULE 03</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">💳 UPI Collect & PIN Scam Checker</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 font-semibold">
            Detect fake collect requests, fake refund support handles, and fraudulent cashback links.
          </p>
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900 border border-indigo-500/30 px-3.5 py-1.5 rounded-full shadow-sm">
          Collect Request Inspection
        </div>
      </div>

      {/* Friendly Critical Safety Rule Card */}
      <div className="p-6 rounded-2xl bg-amber-950/80 border border-amber-500/50 text-amber-200 space-y-2 shadow-2xl">
        <div className="flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-wide text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 animate-pulse" />
          <span>GOLDEN RULE OF UPI SAFETY:</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-bold">
          You enter your 4 or 6-digit UPI PIN <strong className="text-amber-300 underline underline-offset-4">ONLY TO PAY OR SEND MONEY</strong>. You NEVER enter your UPI PIN to receive money, cashbacks, or refunds!
        </p>
      </div>

      {/* Main Form Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* UPI ID Input */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">
              UPI Handle / Virtual Payment Address (VPA)
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. paytm-refund-care@paytm or gpay-reward@ybl"
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-xl px-4 py-3.5 text-sm sm:text-base font-bold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none transition-all shadow-inner placeholder:text-slate-500"
            />
          </div>

          {/* Amount Requested */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">
              Requested Amount <span className="text-slate-400 font-normal">(In Rupees)</span>
            </label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 4999"
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-xl px-4 py-3.5 text-sm sm:text-base font-bold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none transition-all shadow-inner placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Payment Request Message */}
        <div className="space-y-2">
          <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">
            Collect Message or Details
          </label>
          <textarea
            rows={3}
            value={paymentMessage}
            onChange={(e) => setPaymentMessage(e.target.value)}
            placeholder="e.g. 'Paytm Support sent a Collect Request for Rs 4,999. Enter UPI PIN to claim your refund.'"
            className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-2xl p-4 text-base font-bold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none transition-all leading-relaxed shadow-inner placeholder:text-slate-500"
          />
        </div>

        {/* Preset Samples */}
        <div className="space-y-3 pt-2">
          <div className="text-xs sm:text-sm font-extrabold text-slate-300">Click to test sample UPI requests:</div>
          <div className="flex flex-wrap gap-2.5">
            {UPI_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample.senderInfo || '', sample.messageText)}
                className={`text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-xl border transition-all text-left shadow-md ${
                  sample.expectedVerdict === 'FRAUD'
                    ? 'bg-rose-950/80 border-rose-500/50 text-rose-200 hover:bg-rose-900/80'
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

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="text-xs sm:text-sm text-slate-400 font-bold">
            Verifies handle authenticity & PIN scam traps
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {(upiId || paymentMessage) && (
              <button
                onClick={handleClear}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold transition-colors"
              >
                Clear
              </button>
            )}
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || (!upiId.trim() && !paymentMessage.trim())}
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:to-pink-400 text-slate-950 font-black disabled:opacity-50 px-8 py-4 rounded-2xl text-sm sm:text-base tracking-wide transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(99,102,241,0.4)]"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Inspecting UPI Request...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Verify UPI Request</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


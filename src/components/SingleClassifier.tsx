import React, { useState } from 'react';
import { SAMPLE_MESSAGES } from '../data/sampleMessages';
import { SampleMessage, MessageSourceType, ClassificationResult, CustomRule } from '../types';
import {
  Send,
  MessageSquare,
  Mail,
  Share2,
  Link2,
  Sparkles,
  Clipboard,
  X,
  Smartphone,
  AlertCircle,
  HelpCircle,
  SlidersHorizontal,
  Check
} from 'lucide-react';

interface SingleClassifierProps {
  onClassificationComplete: (result: ClassificationResult) => void;
  customRules: CustomRule[];
}

export const SingleClassifier: React.FC<SingleClassifierProps> = ({
  onClassificationComplete,
  customRules,
}) => {
  const [messageText, setMessageText] = useState('');
  const [senderInfo, setSenderInfo] = useState('');
  const [messageType, setMessageType] = useState<MessageSourceType>('SMS');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSelectSample = (sample: SampleMessage) => {
    setMessageText(sample.messageText);
    setSenderInfo(sample.senderInfo);
    setMessageType(sample.messageType);
    setError(null);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setMessageText(text);
        setError(null);
      }
    } catch (err) {
      console.error('Failed to read clipboard:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) {
      setError('Please paste or type a message to analyze.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageText,
          senderInfo,
          messageType,
          customRules,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      onClassificationComplete(data);
    } catch (err: any) {
      console.error('Classification request failed:', err);
      setError(err?.message || 'Failed to analyze message. Please check server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sample Quick Load Presets */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Quick Test Presets (1-Click Sample Messages)
            </span>
          </div>
          <span className="text-[11px] text-slate-400">Click any card to load</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {SAMPLE_MESSAGES.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleSelectSample(sample)}
              className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800/80 hover:border-indigo-500/50 text-left transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-300 block truncate">
                  {sample.title}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{sample.category}</span>
              </div>
              <span
                className={`mt-2 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded self-start ${
                  sample.expectedVerdict === 'PHISHING'
                    ? 'bg-rose-500/20 text-rose-300'
                    : sample.expectedVerdict === 'SPAM'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {sample.expectedVerdict}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5">
        {/* Source Type & Sender Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Message Source Type</label>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setMessageType('SMS')}
                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                  messageType === 'SMS' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>SMS</span>
              </button>

              <button
                type="button"
                onClick={() => setMessageType('EMAIL')}
                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                  messageType === 'EMAIL' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </button>

              <button
                type="button"
                onClick={() => setMessageType('SOCIAL')}
                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                  messageType === 'SOCIAL' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Social</span>
              </button>

              <button
                type="button"
                onClick={() => setMessageType('LINK')}
                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                  messageType === 'LINK' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Link</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Sender Address, Phone, or ID <span className="text-slate-500 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={senderInfo}
              onChange={(e) => setSenderInfo(e.target.value)}
              placeholder="e.g., +1 (800) 555-0192, notice@service.net, @crypto_guru"
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
            />
          </div>
        </div>

        {/* Message Input Textarea */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-300">Message Content to Analyze *</label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePaste}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Clipboard className="w-3.5 h-3.5" />
                Paste Clipboard
              </button>

              {messageText && (
                <button
                  type="button"
                  onClick={() => setMessageText('')}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          <textarea
            rows={5}
            value={messageText}
            onChange={(e) => {
              setMessageText(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Paste your suspicious SMS, Email body, Social DM, or web link text here..."
            className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600 font-mono leading-relaxed"
          />

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span>Supports plain text, links, email headers, or chat logs</span>
            <span>{messageText.length} characters</span>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Powered by Gemini 3.6 Flash AI with Deep Reasoning</span>
          </div>

          <button
            type="submit"
            disabled={loading || !messageText.trim()}
            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
              loading || !messageText.trim()
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-indigo-600/25'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Analyzing Message Threat...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Predict Spam or Authentic</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

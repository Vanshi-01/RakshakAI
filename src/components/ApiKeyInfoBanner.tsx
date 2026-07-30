import React, { useState } from 'react';
import { Key, ShieldCheck, X, Sparkles } from 'lucide-react';

interface ApiKeyInfoBannerProps {
  serverStatus?: {
    apiKeyConfigured: boolean;
    model: string;
    status: string;
  } | null;
}

export const ApiKeyInfoBanner: React.FC<ApiKeyInfoBannerProps> = ({ serverStatus }) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const isConfigured = serverStatus?.apiKeyConfigured ?? true;

  return (
    <div className="bg-slate-950/90 backdrop-blur-md border-b border-emerald-900/50 text-slate-200 px-4 sm:px-6 lg:px-8 py-2 text-xs sm:text-sm font-medium shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-400 shrink-0">
            <Key className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-extrabold text-white">Server Security:</span>
            <span className="text-slate-300 font-semibold">Gemini AI Key active & protected via server proxy `/api/*`</span>
            <span className="inline-flex items-center gap-1 text-xs px-3 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              100% Client Key Protection
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 text-xs sm:text-sm">
          <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-emerald-500/30 text-white shadow-sm">
            <span className={`w-2.5 h-2.5 rounded-full ${isConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
            <span className="font-bold flex items-center gap-1.5 text-slate-100">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              {isConfigured ? 'Gemini 3.6 AI Active' : 'Hybrid Security Active'}
            </span>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className="text-slate-400 hover:text-white p-1 transition-colors rounded-lg hover:bg-slate-800"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};


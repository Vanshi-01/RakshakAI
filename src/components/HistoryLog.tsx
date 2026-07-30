import React, { useState } from 'react';
import { ClassificationResult } from '../types';
import { History, Search, Trash2, Download, ExternalLink, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface HistoryLogProps {
  history: ClassificationResult[];
  onSelectResult: (result: ClassificationResult) => void;
  onClearHistory: () => void;
}

export const HistoryLog: React.FC<HistoryLogProps> = ({
  history,
  onSelectResult,
  onClearHistory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<string>('ALL');
  const { t } = useLanguage();

  const filtered = history.filter((item) => {
    const matchesSearch =
      item.messageText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.senderInfo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.intent.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesVerdict = verdictFilter === 'ALL' || item.verdict === verdictFilter;

    return matchesSearch && matchesVerdict;
  });

  const handleExportCSV = () => {
    if (history.length === 0) return;

    const headers = ['ID', 'Timestamp', 'Verdict', 'Confidence', 'RiskLevel', 'MessageType', 'SenderInfo', 'Intent', 'MessageText'];
    const csvRows = [headers.join(',')];

    history.forEach((item) => {
      const row = [
        item.id,
        item.timestamp,
        item.verdict,
        `${item.confidenceScore}%`,
        item.riskLevel,
        item.messageType,
        `"${(item.senderInfo || '').replace(/"/g, '""')}"`,
        `"${(item.intent || '').replace(/"/g, '""')}"`,
        `"${(item.messageText || '').replace(/"/g, '""')}"`,
      ];
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RakshakAI_Scan_Log_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <History className="w-4 h-4 text-emerald-400" />
            <span>SECURITY AUDIT</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">📋 Scan Activity Logs</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 font-semibold">
            Review past security scans, export CSV report files, and inspect threat details.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            disabled={history.length === 0}
            className="px-4 py-2.5 bg-slate-900 border border-slate-700 hover:border-emerald-500 text-slate-200 hover:text-emerald-400 text-xs sm:text-sm font-extrabold rounded-xl transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-md"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            Export CSV
          </button>

          <button
            onClick={onClearHistory}
            disabled={history.length === 0}
            className="px-4 py-2.5 bg-slate-900 border border-slate-700 hover:border-rose-500 text-slate-300 hover:text-rose-400 text-xs sm:text-sm font-extrabold rounded-xl transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-md"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            Clear
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="glass-card rounded-2xl p-4 sm:p-6 space-y-4 border border-slate-800 shadow-xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Filter logs by keyword, domain, sender, or intent..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-3 bg-slate-950/90 border border-slate-800 text-white rounded-xl text-sm font-bold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 focus:outline-none transition-all placeholder:text-slate-500 shadow-inner"
            />
          </div>

          <div>
            <select
              value={verdictFilter}
              onChange={(e) => setVerdictFilter(e.target.value)}
              className="w-full px-3.5 py-3 bg-slate-950/90 border border-slate-800 text-white rounded-xl text-sm font-bold focus:border-emerald-500 focus:outline-none cursor-pointer shadow-inner"
            >
              <option value="ALL" className="bg-slate-900 text-white">All Verdicts</option>
              <option value="PHISHING" className="bg-slate-900 text-white">Phishing Only</option>
              <option value="FRAUD" className="bg-slate-900 text-white">Fraud Only</option>
              <option value="SPAM" className="bg-slate-900 text-white">Spam Only</option>
              <option value="AUTHENTIC" className="bg-slate-900 text-white">Authentic Only</option>
              <option value="SUSPICIOUS" className="bg-slate-900 text-white">Suspicious Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* History Log List */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center text-slate-400 text-sm font-semibold border border-slate-800 shadow-xl">
          {history.length === 0
            ? 'No scan history logged yet. Use any of the fraud scanners above to start recording activity logs.'
            : 'No prediction logs match your search filters.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectResult(item)}
              className="glass-card rounded-2xl border border-slate-800 hover:border-emerald-500 p-4 sm:p-5 transition-all cursor-pointer group flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl hover:shadow-[0_0_25px_rgba(16,185,129,0.15)]"
            >
              <div className="flex items-start gap-4 max-w-2xl">
                <div
                  className={`px-3 py-1.5 rounded-xl border shrink-0 text-xs sm:text-sm font-black uppercase tracking-wide shadow-sm ${
                    item.verdict === 'PHISHING' || item.verdict === 'FRAUD'
                      ? 'bg-rose-950/90 border-rose-500/50 text-rose-300'
                      : item.verdict === 'SPAM'
                      ? 'bg-amber-950/90 border-amber-500/50 text-amber-300'
                      : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-300'
                  }`}
                >
                  {item.verdict}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-black text-white uppercase">{item.intent}</span>
                    <span className="text-xs text-slate-400 font-semibold">
                      • {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed font-semibold">
                    {item.messageText}
                  </p>

                  {item.senderInfo && (
                    <span className="text-xs text-slate-400 block font-semibold">Source: {item.senderInfo}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 self-end md:self-auto">
                <div className="text-right">
                  <div className="text-sm sm:text-base font-black text-white">{item.confidenceScore}%</div>
                  <div className="text-xs text-slate-400 uppercase font-bold">Confidence</div>
                </div>

                <span className="p-3 rounded-xl bg-slate-900 border border-slate-700 group-hover:border-emerald-400 group-hover:text-emerald-400 text-slate-300 transition-colors shadow-md">
                  <ExternalLink className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

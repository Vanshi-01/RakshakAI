import React, { useState } from 'react';
import { ClassificationResult, MessageSourceType } from '../types';
import { Layers, Upload, Download, Play, CheckCircle, AlertTriangle, ShieldAlert, FileText, RefreshCw } from 'lucide-react';

interface BatchClassifierProps {
  onAddBatchToHistory: (results: ClassificationResult[]) => void;
}

export const BatchClassifier: React.FC<BatchClassifierProps> = ({ onAddBatchToHistory }) => {
  const [rawInput, setRawInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ClassificationResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleLoadSampleCSV = () => {
    const sampleCsv = `CHASE ALERT: Urgent! Your online banking account has been locked. Verify at http://chase-verify-auth.com
G-749201 is your Google verification code. Do not share with anyone.
USPS Notice: Package held due to address error. Pay $0.35 fee at https://usps-redelivery.org
Hi Mom, this is my new phone number. Can you send $200 via Zelle?
Dental reminder: Checkup tomorrow at 2:30 PM with Dr. Miller. Reply C to confirm.`;
    setRawInput(sampleCsv);
    setError(null);
  };

  const handleProcessBatch = async () => {
    const lines = rawInput
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      setError('Please paste at least one message line.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const itemsPayload = lines.map((line, idx) => ({
        id: `batch-item-${idx}`,
        messageText: line,
        senderInfo: '',
        messageType: 'SMS' as MessageSourceType,
      }));

      const res = await fetch('/api/batch-classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsPayload }),
      });

      if (!res.ok) {
        throw new Error(`Batch processing failed with HTTP ${res.status}`);
      }

      const data = await res.json();
      const batchResults: ClassificationResult[] = data.results || [];
      setResults(batchResults);
      onAddBatchToHistory(batchResults);
    } catch (err: any) {
      console.error('Batch classification error:', err);
      setError(err?.message || 'Failed to process batch.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (results.length === 0) return;

    const headers = ['ID', 'Verdict', 'Confidence', 'RiskLevel', 'Intent', 'MessageText'];
    const csvRows = [headers.join(',')];

    results.forEach((r) => {
      const row = [
        r.id,
        r.verdict,
        `${r.confidenceScore}%`,
        r.riskLevel,
        `"${(r.intent || '').replace(/"/g, '""')}"`,
        `"${(r.messageText || '').replace(/"/g, '""')}"`,
      ];
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SpamGuard_Batch_Report_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const spamCount = results.filter((r) => r.verdict === 'SPAM' || r.verdict === 'PHISHING').length;
  const authenticCount = results.filter((r) => r.verdict === 'AUTHENTIC').length;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Batch Message Spam Classifier
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Paste multiple messages (one per line) to analyze bulk SMS logs, email dumps, or customer service tickets.
            </p>
          </div>

          <button
            onClick={handleLoadSampleCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Load Sample Batch
          </button>
        </div>

        <textarea
          rows={6}
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Paste messages here, one message per line..."
          className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 font-mono leading-relaxed"
        />

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-400">
            {rawInput.split('\n').filter((l) => l.trim()).length} messages queued for batch analysis
          </span>

          <button
            onClick={handleProcessBatch}
            disabled={loading || !rawInput.trim()}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm text-white flex items-center gap-2 shadow-lg transition-all cursor-pointer ${
              loading || !rawInput.trim()
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Classifying Batch...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Run Batch Classifier</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Table */}
      {results.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">Batch Analysis Results</h3>
              <div className="flex items-center gap-3 text-xs mt-1">
                <span className="text-rose-400 font-semibold">{spamCount} Spam/Phishing</span>
                <span className="text-emerald-400 font-semibold">{authenticCount} Authentic</span>
                <span className="text-slate-400">{results.length} Total Processed</span>
              </div>
            </div>

            <button
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Batch CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                <tr>
                  <th className="p-3">Verdict</th>
                  <th className="p-3">Risk Level</th>
                  <th className="p-3">Confidence</th>
                  <th className="p-3">Message Text</th>
                  <th className="p-3">Intent Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {results.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-950/50 transition-colors">
                    <td className="p-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase border ${
                          r.verdict === 'PHISHING'
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                            : r.verdict === 'SPAM'
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        }`}
                      >
                        {r.verdict}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap font-medium text-slate-200">{r.riskLevel}</td>
                    <td className="p-3 whitespace-nowrap font-bold text-white">{r.confidenceScore}%</td>
                    <td className="p-3 max-w-md truncate font-mono text-slate-300">{r.messageText}</td>
                    <td className="p-3 text-slate-400">{r.intent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

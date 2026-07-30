import React from 'react';
import { ClassificationResult } from '../types';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { ShieldAlert, ShieldCheck, BarChart3, Flame, Activity } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface StatsDashboardProps {
  history: ClassificationResult[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ history }) => {
  const { t } = useLanguage();
  const totalAnalyzed = history.length;
  const phishingCount = history.filter((r) => r.verdict === 'PHISHING' || r.verdict === 'FRAUD').length;
  const spamCount = history.filter((r) => r.verdict === 'SPAM').length;
  const authenticCount = history.filter((r) => r.verdict === 'AUTHENTIC').length;
  const suspiciousCount = history.filter((r) => r.verdict === 'SUSPICIOUS').length;

  const totalThreats = phishingCount + spamCount + suspiciousCount;
  const threatPercentage = totalAnalyzed > 0 ? Math.round((totalThreats / totalAnalyzed) * 100) : 0;

  // Pie chart data
  const pieData = [
    { name: 'Phishing / Fraud', value: phishingCount, color: '#f43f5e' },
    { name: 'Spam', value: spamCount, color: '#f59e0b' },
    { name: 'Authentic', value: authenticCount, color: '#10b981' },
    { name: 'Suspicious', value: suspiciousCount, color: '#06b6d4' },
  ].filter((d) => d.value > 0);

  // Source Type Distribution
  const sourcesMap: Record<string, { authentic: number; threats: number }> = {
    SMS: { authentic: 0, threats: 0 },
    URL: { authentic: 0, threats: 0 },
    UPI: { authentic: 0, threats: 0 },
    SCREENSHOT: { authentic: 0, threats: 0 },
  };

  history.forEach((r) => {
    const type = r.messageType || 'SMS';
    if (!sourcesMap[type]) sourcesMap[type] = { authentic: 0, threats: 0 };
    if (r.verdict === 'AUTHENTIC') {
      sourcesMap[type].authentic += 1;
    } else {
      sourcesMap[type].threats += 1;
    }
  });

  const barData = Object.keys(sourcesMap).map((key) => ({
    source: key,
    Authentic: sourcesMap[key].authentic,
    Threats: sourcesMap[key].threats,
  }));

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>THREAT METRICS & ANALYTICS</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">📊 System Protection Stats</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 font-semibold">
            Real-time telemetry on scan counts, verdict distributions, and threat vectors.
          </p>
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900 border border-emerald-500/30 px-3.5 py-1.5 rounded-full shadow-sm">
          Telemetry Board
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-2 border border-slate-800 shadow-xl bg-slate-900/90">
          <div className="flex items-center justify-between text-slate-300 text-xs sm:text-sm font-extrabold uppercase tracking-wider">
            <span>Total Scans</span>
            <Activity className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-4xl font-black text-white">{totalAnalyzed}</div>
          <p className="text-xs text-slate-400 font-semibold">Evaluated by RakshakAI</p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2 border border-rose-500/40 shadow-xl bg-rose-950/60">
          <div className="flex items-center justify-between text-rose-400 text-xs sm:text-sm font-extrabold uppercase tracking-wider">
            <span>Threat Rate</span>
            <Flame className="w-5 h-5 text-rose-400" />
          </div>
          <div className="text-4xl font-black text-rose-300">{threatPercentage}%</div>
          <p className="text-xs text-slate-300 font-semibold">{totalThreats} total threat flags</p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2 border border-emerald-500/40 shadow-xl bg-emerald-950/60">
          <div className="flex items-center justify-between text-emerald-400 text-xs sm:text-sm font-extrabold uppercase tracking-wider">
            <span>Authentic Items</span>
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-4xl font-black text-emerald-300">{authenticCount}</div>
          <p className="text-xs text-slate-300 font-semibold">Verified clean & safe</p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2 border border-slate-800 shadow-xl bg-slate-900/90">
          <div className="flex items-center justify-between text-rose-400 text-xs sm:text-sm font-extrabold uppercase tracking-wider">
            <span>Phishing & Fraud</span>
            <ShieldAlert className="w-5 h-5 text-rose-400" />
          </div>
          <div className="text-4xl font-black text-white">{phishingCount}</div>
          <p className="text-xs text-slate-400 font-semibold">High severity attacks</p>
        </div>
      </div>

      {/* Recharts Analytics */}
      {totalAnalyzed === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center text-slate-400 text-sm font-semibold border border-slate-800 shadow-xl">
          No scan metrics logged yet. Perform scans in SMS, URL, UPI, or Screenshot modules to view analytics graphs.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart */}
          <div className="glass-card rounded-3xl p-6 space-y-4 border border-slate-800 shadow-2xl">
            <h3 className="text-xs sm:text-sm font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
              Verdict Breakdown
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', color: '#f8fafc', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="glass-card rounded-3xl p-6 space-y-4 border border-slate-800 shadow-2xl">
            <h3 className="text-xs sm:text-sm font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              Threats vs Authentic by Source
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="source" stroke="#94a3b8" fontSize={12} fontWeight="bold" />
                  <YAxis stroke="#94a3b8" fontSize={12} fontWeight="bold" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', color: '#f8fafc', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold' }}
                  />
                  <Legend />
                  <Bar dataKey="Authentic" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Threats" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

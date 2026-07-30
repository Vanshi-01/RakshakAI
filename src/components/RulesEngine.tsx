import React, { useState } from 'react';
import { CustomRule } from '../types';
import { Sliders, Plus, Trash2, ToggleLeft, ToggleRight, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface RulesEngineProps {
  customRules: CustomRule[];
  setCustomRules: React.Dispatch<React.SetStateAction<CustomRule[]>>;
}

export const RulesEngine: React.FC<RulesEngineProps> = ({ customRules, setCustomRules }) => {
  const [ruleName, setRuleName] = useState('');
  const [pattern, setPattern] = useState('');
  const [ruleType, setRuleType] = useState<'whitelist' | 'blacklist'>('blacklist');
  const [target, setTarget] = useState<'sender' | 'content' | 'link' | 'upi'>('content');
  const [action, setAction] = useState<'force_authentic' | 'force_spam' | 'flag'>('force_spam');
  const { t } = useLanguage();

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim() || !pattern.trim()) return;

    const newRule: CustomRule = {
      id: `rule-${Date.now()}`,
      name: ruleName.trim(),
      pattern: pattern.trim(),
      ruleType,
      target,
      action,
      enabled: true,
      createdAt: new Date().toISOString(),
    };

    setCustomRules((prev) => [newRule, ...prev]);
    setRuleName('');
    setPattern('');
  };

  const handleToggleRule = (id: string) => {
    setCustomRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleDeleteRule = (id: string) => {
    setCustomRules((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>CUSTOM RULES</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">🎛️ Custom Rules Engine</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 font-semibold">
            Override AI predictions with custom whitelist domain rules, blacklisted sender headers, or banned keyword patterns.
          </p>
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900 border border-emerald-500/30 px-3.5 py-1.5 rounded-full shadow-sm">
          Custom Override Logic
        </div>
      </div>

      {/* Add New Rule Form */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800 shadow-2xl">
        <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <Plus className="w-5 h-5 text-emerald-400" />
          <span>Create New Custom Filter Rule</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">Rule Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Trust HR Domain"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-xl px-3.5 py-3 text-sm font-bold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 focus:outline-none transition-all placeholder:text-slate-500 shadow-inner"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">Keyword / Pattern</label>
            <input
              type="text"
              required
              placeholder="e.g. @company.com or wire"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-xl px-3.5 py-3 text-sm font-bold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 focus:outline-none transition-all placeholder:text-slate-500 shadow-inner"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">Rule Type</label>
            <select
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value as any)}
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-xl px-3.5 py-3 text-sm font-bold focus:border-emerald-500 focus:outline-none cursor-pointer shadow-inner"
            >
              <option value="blacklist" className="bg-slate-900 text-white">Blacklist (Mark Threat)</option>
              <option value="whitelist" className="bg-slate-900 text-white">Whitelist (Mark Safe)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">Trigger Action</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value as any)}
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-xl px-3.5 py-3 text-sm font-bold focus:border-emerald-500 focus:outline-none cursor-pointer shadow-inner"
            >
              <option value="force_spam" className="bg-slate-900 text-white">Force SPAM / PHISHING</option>
              <option value="force_authentic" className="bg-slate-900 text-white">Force AUTHENTIC</option>
              <option value="flag" className="bg-slate-900 text-white">Flag as SUSPICIOUS</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleAddRule}
          className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black px-8 py-3.5 rounded-2xl text-sm sm:text-base tracking-wide transition-all shadow-[0_0_20px_rgba(16,185,129,0.35)]"
        >
          Save & Activate Rule
        </button>
      </div>

      {/* Rules Table */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4 border border-slate-800 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-black text-slate-200 uppercase tracking-wider">Active Custom Rules ({customRules.length})</span>
        </div>

        {customRules.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm font-semibold rounded-2xl bg-slate-950/80 border border-slate-800">
            No custom rules created yet. Define custom patterns above to bypass or enforce scan rules.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase tracking-wider text-xs font-black">
                <tr>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Rule Name</th>
                  <th className="p-3.5">Pattern</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Action</th>
                  <th className="p-3.5 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {customRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3.5">
                      <button
                        onClick={() => handleToggleRule(rule.id)}
                        className="text-xs sm:text-sm font-extrabold"
                      >
                        {rule.enabled ? (
                          <span className="text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-500/50">[ACTIVE]</span>
                        ) : (
                          <span className="text-slate-500 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800">[DISABLED]</span>
                        )}
                      </button>
                    </td>
                    <td className="p-3.5 font-bold text-white">{rule.name}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs font-bold">
                        {rule.pattern}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase ${
                        rule.ruleType === 'blacklist' ? 'bg-rose-950/80 text-rose-300 border border-rose-500/50' : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/50'
                      }`}>
                        {rule.ruleType}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-300 font-semibold">{rule.action}</td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleDeleteRule(rule.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                        title="Delete rule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

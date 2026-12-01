import React, { useMemo, useState } from 'react';
import {
  Search,
  Trash2,
  Eye,
  GitCompareArrows,
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PredictionHistoryPage: React.FC = () => {
  const {
    history,
    navigate,
    setActiveMolecule,
    deleteHistoryEntry,
    clearHistory,
    addToComparison,
  } = useApp();

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'Low' | 'Moderate' | 'High'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'drugLikeness' | 'mw'>('newest');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history
      .filter((m) => {
        if (q && !m.name.toLowerCase().includes(q) && !m.smiles.toLowerCase().includes(q)) {
          return false;
        }
        if (riskFilter !== 'all' && m.predictions.toxicityRisk !== riskFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'drugLikeness') return b.predictions.drugLikeness - a.predictions.drugLikeness;
        if (sortBy === 'mw') return a.descriptors.molecularWeight - b.descriptors.molecularWeight;
        return new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime();
      });
  }, [history, search, riskFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Prediction History
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Audit past molecular analyses, reopen full predictions, or remove entries.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search molecule or SMILES..."
              className="w-full pl-9 pr-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label="Filter by toxicity risk"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as typeof riskFilter)}
            className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Toxicity Profiles</option>
            <option value="Low">Low Toxicity Risk</option>
            <option value="Moderate">Moderate Toxicity Risk</option>
            <option value="High">High Toxicity Risk</option>
          </select>

          <select
            aria-label="Sort history"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="newest">Sort: Most Recent</option>
            <option value="drugLikeness">Sort: Highest Drug-Likeness</option>
            <option value="mw">Sort: Lowest Molecular Weight</option>
          </select>
        </div>
      </section>

      {/* History Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FlaskConical className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {history.length === 0
                ? 'Your prediction history is empty.'
                : 'No history records match your current search or filter.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Run a molecular analysis to record graph features and simulated property predictions.
            </p>
            <button
              type="button"
              onClick={() => navigate('analysis')}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Analyze New Molecule</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Molecule</th>
                  <th className="py-3 px-4">SMILES</th>
                  <th className="py-3 px-4">Analysis Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Key Properties</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {filtered.map((mol) => {
                  const RiskIcon =
                    mol.predictions.toxicityRisk === 'Low'
                      ? CheckCircle2
                      : mol.predictions.toxicityRisk === 'Moderate'
                      ? AlertTriangle
                      : ShieldAlert;
                  const riskColor =
                    mol.predictions.toxicityRisk === 'Low'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : mol.predictions.toxicityRisk === 'Moderate'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400';

                  return (
                    <tr key={mol.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {mol.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {mol.descriptors.formula}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                        {mol.smiles}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {new Date(mol.analyzedAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 font-medium ${riskColor}`}>
                          <RiskIcon className="w-3.5 h-3.5" />
                          <span>{mol.status} · {mol.predictions.toxicityRisk} Tox</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        MW {mol.descriptors.molecularWeight} · LogP {mol.predictions.logP} · DL {mol.predictions.drugLikeness.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveMolecule(mol);
                              navigate('prediction');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-cyan-500/12 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Results</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => addToComparison(mol)}
                            className="p-1.5 rounded-md text-violet-500 hover:bg-violet-500/15 cursor-pointer"
                            title="Add to Comparison"
                            aria-label={`Compare ${mol.name}`}
                          >
                            <GitCompareArrows className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteHistoryEntry(mol.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            title="Delete history entry"
                            aria-label={`Delete ${mol.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

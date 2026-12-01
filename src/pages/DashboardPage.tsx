import React, { useMemo } from 'react';
import {
  FlaskConical,
  Compass,
  GitCompareArrows,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ZAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';

export const DashboardPage: React.FC = () => {
  const {
    history,
    catalog,
    exploredCount,
    navigate,
    setActiveMolecule,
  } = useApp();

  const avgConfidence = useMemo(() => {
    const source = history.length > 0 ? history : catalog;
    const sum = source.reduce((acc, m) => acc + m.predictions.confidence, 0);
    return Math.round((sum / source.length) * 100);
  }, [history, catalog]);

  const activityData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
    const baseCounts = [4, 7, 5, 9, 11, 8, Math.max(6, history.length)];
    return days.map((day, idx) => ({
      day,
      analyses: baseCounts[idx],
      predictions: baseCounts[idx] * 5,
    }));
  }, [history.length]);

  const distributionData = useMemo(() => {
    const all = history.length >= 4 ? history : catalog;
    const bins = [
      { range: '0.0–0.4', label: 'Low DL', count: 0 },
      { range: '0.4–0.6', label: 'Moderate', count: 0 },
      { range: '0.6–0.8', label: 'Good', count: 0 },
      { range: '0.8–1.0', label: 'Lead-Like', count: 0 },
    ];
    all.forEach((m) => {
      const dl = m.predictions.drugLikeness;
      if (dl < 0.4) bins[0].count++;
      else if (dl < 0.6) bins[1].count++;
      else if (dl < 0.8) bins[2].count++;
      else bins[3].count++;
    });
    return bins;
  }, [history, catalog]);

  const chemicalSpaceTrend = useMemo(() => {
    const list = history.length >= 4 ? history : catalog;
    return list.slice(0, 12).map((m) => ({
      name: m.name,
      mw: m.descriptors.molecularWeight,
      logP: m.predictions.logP,
      aiScore: m.predictions.aiScore,
    }));
  }, [history, catalog]);

  const recentRecords = history.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Actions */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-6 lg:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400 mb-2">
              DEMO MODE · ACADEMIC RESEARCH WORKBENCH
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Welcome to MoleculeScape AI Studio
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Explore molecular structures, predict compound properties, and discover molecular insights using deep learning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('analysis')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FlaskConical className="w-4 h-4" />
              <span>Analyze New Molecule</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('explorer')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4 text-emerald-400" />
              <span>Explore Compounds</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('comparison')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
            >
              <GitCompareArrows className="w-4 h-4 text-violet-400" />
              <span>Compare Molecules</span>
            </button>
          </div>
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Molecules Analyzed
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {history.length}
            </span>
            <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
              +{Math.min(history.length, 3)} session
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Parsed into graph nodes &amp; edges
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Predictions Completed
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {history.length * 5}
            </span>
            <span className="text-xs font-mono text-violet-600 dark:text-violet-400">
              5 tasks / mol
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            LogP, LogS, Tox, QED, Bioavailability
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Compounds Explored
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {exploredCount}
            </span>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
              of {catalog.length} catalog
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Reference &amp; candidate scaffolds
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Model Confidence
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {avgConfidence}%
            </span>
            <span className="text-xs font-mono text-amber-600 dark:text-amber-400">
              Demo Output
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Simulated GNN readout certainty
          </p>
        </div>
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Molecular Analysis Activity */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Molecular Analysis Activity
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Compounds processed and multi-task predictions generated
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              7-Day Window
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="cyanArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="purpleArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="predictions"
                  name="Property Predictions"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="url(#purpleArea)"
                />
                <Area
                  type="monotone"
                  dataKey="analyses"
                  name="Molecules Analyzed"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  fill="url(#cyanArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Property Prediction Distribution */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Drug-Likeness Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Simulated score intervals across analyzed molecules
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-500">QED Index</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distributionData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="range" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Bar dataKey="count" name="Compounds" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Secondary Row: Chemical Space MW vs LogP + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Compound Chemical Space (MW vs LogP)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Lipinski bioavailability envelope across recent compounds
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 14, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis
                  type="number"
                  dataKey="mw"
                  name="Molecular Weight"
                  unit=" Da"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="logP"
                  name="LogP"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                />
                <ZAxis type="number" dataKey="aiScore" range={[60, 220]} name="AI Score" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Scatter name="Compounds" data={chemicalSpaceTrend} fill="#38BDF8" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Molecular Predictions */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Recent Molecular Predictions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any entry to open its full predicted property profile
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('history')}
              className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentRecords.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No molecular analyses recorded yet. Click &ldquo;Analyze New Molecule&rdquo; to begin.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Molecule</th>
                    <th className="py-2.5 pr-3">SMILES</th>
                    <th className="py-2.5 pr-3">Predicted Properties</th>
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
                  {recentRecords.map((mol) => {
                    const RiskIcon =
                      mol.predictions.toxicityRisk === 'Low'
                        ? CheckCircle2
                        : mol.predictions.toxicityRisk === 'Moderate'
                        ? AlertTriangle
                        : ShieldAlert;
                    const riskClass =
                      mol.predictions.toxicityRisk === 'Low'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : mol.predictions.toxicityRisk === 'Moderate'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400';

                    return (
                      <tr
                        key={mol.id}
                        onClick={() => {
                          setActiveMolecule(mol);
                          navigate('prediction');
                        }}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                      >
                        <td className="py-3 pr-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {mol.name}
                        </td>
                        <td className="py-3 pr-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 max-w-[150px] truncate">
                          {mol.smiles}
                        </td>
                        <td className="py-3 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          LogP {mol.predictions.logP} · DL {mol.predictions.drugLikeness.toFixed(2)} · {mol.descriptors.molecularWeight} Da
                        </td>
                        <td className="py-3 pr-3 text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {new Date(mol.analyzedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 font-medium ${riskClass}`}>
                            <RiskIcon className="w-3.5 h-3.5" />
                            <span>{mol.status}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Droplets,
  ShieldCheck,
  Sparkles,
  Plus,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { MoleculeCanvas } from '../components/MoleculeCanvas';

const SLOT_COLORS = ['#06B6D4', '#8B5CF6', '#10B981'];

export const MoleculeComparisonPage: React.FC = () => {
  const {
    catalog,
    history,
    comparisonIds,
    setComparisonSlot,
    removeFromComparison,
    addToComparison,
  } = useApp();

  const allMolecules = useMemo(() => {
    const map = new Map(catalog.map((m) => [m.id, m]));
    history.forEach((m) => map.set(m.id, m));
    return Array.from(map.values());
  }, [catalog, history]);

  const comparedMols = useMemo(() => {
    return comparisonIds
      .map((id) => allMolecules.find((m) => m.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [comparisonIds, allMolecules]);

  const insights = useMemo(() => {
    if (comparedMols.length < 2) return null;
    const bestSolubility = [...comparedMols].sort(
      (a, b) => b.predictions.solubilityScore - a.predictions.solubilityScore
    )[0];
    const lowestToxicity = [...comparedMols].sort(
      (a, b) => a.predictions.toxicityProbability - b.predictions.toxicityProbability
    )[0];
    const bestDrugLikeness = [...comparedMols].sort(
      (a, b) => b.predictions.drugLikeness - a.predictions.drugLikeness
    )[0];
    const maxMW = Math.max(...comparedMols.map((m) => m.descriptors.molecularWeight));
    const minMW = Math.min(...comparedMols.map((m) => m.descriptors.molecularWeight));
    return {
      bestSolubility,
      lowestToxicity,
      bestDrugLikeness,
      mwSpread: (maxMW - minMW).toFixed(1),
    };
  }, [comparedMols]);

  const radarData = useMemo(() => {
    const metrics = [
      { key: 'Drug-Likeness', fn: (m: typeof comparedMols[0]) => Math.round(m.predictions.drugLikeness * 100) },
      { key: 'Solubility', fn: (m: typeof comparedMols[0]) => m.predictions.solubilityScore },
      { key: 'Bioavailability', fn: (m: typeof comparedMols[0]) => Math.round(m.predictions.bioavailability * 100) },
      { key: 'Safety (1-Tox)', fn: (m: typeof comparedMols[0]) => Math.round((1 - m.predictions.toxicityProbability) * 100) },
      { key: 'Complexity', fn: (m: typeof comparedMols[0]) => Math.round(m.descriptors.complexityScore) },
    ];
    return metrics.map((metric) => {
      const row: Record<string, string | number> = { metric: metric.key };
      comparedMols.forEach((m, idx) => {
        row[`mol${idx}`] = metric.fn(m);
      });
      return row;
    });
  }, [comparedMols]);

  const barComparisonData = useMemo(() => {
    return comparedMols.map((m) => ({
      name: m.name,
      drugLikeness: Math.round(m.predictions.drugLikeness * 100),
      solubility: m.predictions.solubilityScore,
      bioavailability: Math.round(m.predictions.bioavailability * 100),
      safety: Math.round((1 - m.predictions.toxicityProbability) * 100),
    }));
  }, [comparedMols]);

  return (
    <div className="space-y-6">
      {/* Molecule Slot Selectors */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Side-by-Side Molecular Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select 2 or 3 compounds to contrast calculated descriptors, simulated ADMET properties, and structural complexity.
            </p>
          </div>
          {comparedMols.length < 3 && allMolecules.length > comparedMols.length && (
            <button
              type="button"
              onClick={() => {
                const candidate = allMolecules.find((m) => !comparisonIds.includes(m.id));
                if (candidate) addToComparison(candidate);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add 3rd Molecule</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {comparedMols.map((mol, idx) => (
            <div
              key={`${mol.id}-${idx}`}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: SLOT_COLORS[idx] }}
                  />
                  <select
                    aria-label={`Select molecule ${idx + 1}`}
                    value={mol.id}
                    onChange={(e) => setComparisonSlot(idx, e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-md text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    {allMolecules.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name} ({opt.descriptors.formula})
                      </option>
                    ))}
                  </select>
                </div>
                {comparedMols.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeFromComparison(mol.id)}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 cursor-pointer"
                    aria-label={`Remove ${mol.name} from comparison`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <MoleculeCanvas graph={mol.graph} name={mol.name} compact />

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span>{mol.descriptors.formula}</span>
                <span className="tabular-nums">{mol.descriptors.molecularWeight} Da</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Automated Comparison Highlights */}
      {insights && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-4">
            <div className="flex items-center gap-2 text-xs text-sky-500 font-medium">
              <Droplets className="w-4 h-4" />
              <span>Better Solubility</span>
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
              {insights.bestSolubility.name}
            </div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              LogS {insights.bestSolubility.predictions.solubilityLogS} ({insights.bestSolubility.predictions.solubilityClass})
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-4">
            <div className="flex items-center gap-2 text-xs text-emerald-500 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Lower Predicted Toxicity</span>
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
              {insights.lowestToxicity.name}
            </div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {Math.round(insights.lowestToxicity.predictions.toxicityProbability * 100)}% risk probability ({insights.lowestToxicity.predictions.toxicityRisk})
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-4">
            <div className="flex items-center gap-2 text-xs text-cyan-500 font-medium">
              <Sparkles className="w-4 h-4" />
              <span>Better Drug-Likeness</span>
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
              {insights.bestDrugLikeness.name}
            </div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Score {insights.bestDrugLikeness.predictions.drugLikeness.toFixed(2)} / 1.00
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-4">
            <div className="flex items-center gap-2 text-xs text-violet-500 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>Mass Delta Range</span>
            </div>
            <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1.5">
              Δ {insights.mwSpread} Da
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Molecular weight spread across selection
            </div>
          </div>
        </section>
      )}

      {/* Detailed Comparison Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Physicochemical &amp; Predicted Property Matrix
          </h3>
          <span className="text-xs font-mono text-amber-500">DEMO SIMULATED OUTPUT</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4">Property</th>
                {comparedMols.map((mol, idx) => (
                  <th key={mol.id} className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: SLOT_COLORS[idx] }}
                      />
                      <span>{mol.name}</span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {[
                {
                  label: 'Molecular Weight',
                  render: (m: typeof comparedMols[0]) => `${m.descriptors.molecularWeight} g/mol`,
                  bestId: null,
                },
                {
                  label: 'LogP (Lipophilicity)',
                  render: (m: typeof comparedMols[0]) => String(m.predictions.logP),
                  bestId: null,
                },
                {
                  label: 'Solubility (LogS)',
                  render: (m: typeof comparedMols[0]) => `${m.predictions.solubilityLogS} (${m.predictions.solubilityClass})`,
                  bestId: insights?.bestSolubility.id,
                },
                {
                  label: 'Toxicity Risk',
                  render: (m: typeof comparedMols[0]) => `${m.predictions.toxicityRisk} (${Math.round(m.predictions.toxicityProbability * 100)}%)`,
                  bestId: insights?.lowestToxicity.id,
                },
                {
                  label: 'Drug-Likeness Score',
                  render: (m: typeof comparedMols[0]) => m.predictions.drugLikeness.toFixed(2),
                  bestId: insights?.bestDrugLikeness.id,
                },
                {
                  label: 'Hydrogen Bond Donors',
                  render: (m: typeof comparedMols[0]) => String(m.descriptors.hbd),
                  bestId: null,
                },
                {
                  label: 'Hydrogen Bond Acceptors',
                  render: (m: typeof comparedMols[0]) => String(m.descriptors.hba),
                  bestId: null,
                },
                {
                  label: 'Molecular Complexity',
                  render: (m: typeof comparedMols[0]) => `${m.descriptors.complexityScore} / 100`,
                  bestId: null,
                },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 font-medium text-slate-600 dark:text-slate-300">
                    {row.label}
                  </td>
                  {comparedMols.map((m) => {
                    const isBest = row.bestId === m.id;
                    return (
                      <td
                        key={m.id}
                        className={`py-3 px-3 font-mono tabular-nums ${
                          isBest
                            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {row.render(m)} {isBest ? '★' : ''}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Comparison Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Overlaid ADMET Radar Comparison
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.22)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 10 }} />
                {comparedMols.map((m, idx) => (
                  <Radar
                    key={m.id}
                    name={m.name}
                    dataKey={`mol${idx}`}
                    stroke={SLOT_COLORS[idx]}
                    fill={SLOT_COLORS[idx]}
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                ))}
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Normalized Property Comparison (0–100)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barComparisonData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="drugLikeness" name="Drug-Likeness" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="solubility" name="Solubility" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bioavailability" name="Bioavailability" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="safety" name="Safety" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';

export const PropertyPredictionPage: React.FC = () => {
  const { activeMolecule, setActiveMolecule, history, catalog } = useApp();

  const selectableMolecules = useMemo(() => {
    const map = new Map(catalog.map((m) => [m.id, m]));
    history.forEach((m) => map.set(m.id, m));
    return Array.from(map.values());
  }, [catalog, history]);

  const { descriptors, predictions } = activeMolecule;

  const radarData = useMemo(() => {
    const normMW = Math.max(10, Math.min(100, 100 - Math.abs(descriptors.molecularWeight - 300) / 3.5));
    const normLogP = Math.max(10, Math.min(100, 100 - Math.abs(predictions.logP - 2.2) * 18));
    return [
      { axis: 'Drug-Likeness', value: Math.round(predictions.drugLikeness * 100) },
      { axis: 'Bioavailability', value: Math.round(predictions.bioavailability * 100) },
      { axis: 'Solubility', value: predictions.solubilityScore },
      { axis: 'Safety (1-Tox)', value: Math.round((1 - predictions.toxicityProbability) * 100) },
      { axis: 'MW Balance', value: Math.round(normMW) },
      { axis: 'LogP Balance', value: Math.round(normLogP) },
    ];
  }, [descriptors.molecularWeight, predictions]);

  const confidenceBars = useMemo(
    () => [
      { task: 'LogP', confidence: Math.round(predictions.confidence * 100), score: Math.min(100, Math.max(15, Math.round((predictions.logP + 2) * 14))) },
      { task: 'Solubility', confidence: Math.round((predictions.confidence - 0.03) * 100), score: predictions.solubilityScore },
      { task: 'Toxicity', confidence: Math.round((predictions.confidence - 0.05) * 100), score: Math.round((1 - predictions.toxicityProbability) * 100) },
      { task: 'Drug-Like', confidence: Math.round(predictions.confidence * 100), score: Math.round(predictions.drugLikeness * 100) },
      { task: 'Bioavail.', confidence: Math.round((predictions.confidence - 0.02) * 100), score: Math.round(predictions.bioavailability * 100) },
    ],
    [predictions]
  );

  const predictedCards = [
    {
      label: 'Partition Coefficient (LogP)',
      value: predictions.logP.toFixed(2),
      unit: 'cLogP',
      progress: Math.min(100, Math.max(8, ((predictions.logP + 2) / 8) * 100)),
      accent: 'bg-cyan-500',
      interpretation:
        predictions.logP < 0
          ? 'Hydrophilic profile; strong aqueous affinity, lower passive membrane diffusion.'
          : predictions.logP <= 3.5
          ? 'Optimal lipophilicity window (0–3.5) for oral absorption and CNS/cell permeability.'
          : 'Elevated lipophilicity; may increase plasma protein binding and reduce solubility.',
      confidence: `${Math.round(predictions.confidence * 100)}%`,
    },
    {
      label: 'Aqueous Solubility (LogS)',
      value: predictions.solubilityLogS.toFixed(2),
      unit: `log mol/L · ${predictions.solubilityClass}`,
      progress: predictions.solubilityScore,
      accent: 'bg-sky-500',
      interpretation:
        predictions.solubilityClass === 'High'
          ? 'High aqueous solubility favorable for oral formulation and dissolution.'
          : predictions.solubilityClass === 'Moderate'
          ? 'Moderate solubility suitable for standard formulation strategies.'
          : 'Low solubility; salt selection or lipid-based delivery may be required.',
      confidence: `${Math.round((predictions.confidence - 0.03) * 100)}%`,
    },
    {
      label: 'Toxicity Risk Assessment',
      value: predictions.toxicityRisk,
      unit: `${Math.round(predictions.toxicityProbability * 100)}% alert probability`,
      progress: Math.round(predictions.toxicityProbability * 100),
      accent:
        predictions.toxicityRisk === 'Low'
          ? 'bg-emerald-500'
          : predictions.toxicityRisk === 'Moderate'
          ? 'bg-amber-500'
          : 'bg-rose-500',
      interpretation:
        predictions.toxicityRisk === 'Low'
          ? 'Low predicted mutagenic, irritant, or tumorigenic structural alert burden.'
          : predictions.toxicityRisk === 'Moderate'
          ? 'Moderate structural alert signal; secondary in-vitro screening recommended.'
          : 'Elevated toxicity alert probability detected; scaffold modification advised.',
      confidence: `${Math.round((predictions.confidence - 0.05) * 100)}%`,
    },
    {
      label: 'Drug-Likeness Score',
      value: predictions.drugLikeness.toFixed(2),
      unit: '/ 1.00 QED-like',
      progress: Math.round(predictions.drugLikeness * 100),
      accent: 'bg-emerald-500',
      interpretation:
        predictions.drugLikeness >= 0.7
          ? 'Strong drug-like physicochemical balance matching oral small-molecule candidates.'
          : predictions.drugLikeness >= 0.45
          ? 'Moderate drug-likeness; viable fragment or lead optimization starting point.'
          : 'Low drug-likeness score outside typical oral drug chemical space.',
      confidence: `${Math.round(predictions.confidence * 100)}%`,
    },
    {
      label: 'Oral Bioavailability Score',
      value: `${Math.round(predictions.bioavailability * 100)}%`,
      unit: 'F% estimate',
      progress: Math.round(predictions.bioavailability * 100),
      accent: 'bg-violet-500',
      interpretation:
        predictions.bioavailability >= 0.65
          ? 'Favorable gastrointestinal absorption and low first-pass polar barrier.'
          : 'Moderate to reduced oral bioavailability due to polarity or rotatable bonds.',
      confidence: `${Math.round((predictions.confidence - 0.02) * 100)}%`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Honest Model Mode Banner & Molecule Selector */}
      <section className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-mono font-semibold text-amber-600 dark:text-amber-400">
              DEMO / SIMULATED MODEL OUTPUT
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              <strong>Calculated Descriptors</strong> (MW, Formula, HBD, HBA, Rotatable Bonds, Lipinski Rules) are computed directly from molecular graph topology. <strong>Predicted Properties</strong> (LogP, LogS, Toxicity, Drug-Likeness, Bioavailability) are simulated model outputs for academic demonstration.
            </p>
          </div>
        </div>

        <div className="shrink-0 min-w-[220px]">
          <label htmlFor="pred-mol-select" className="sr-only">
            Select molecule
          </label>
          <select
            id="pred-mol-select"
            value={activeMolecule.id}
            onChange={(e) => {
              const found = selectableMolecules.find((m) => m.id === e.target.value);
              if (found) setActiveMolecule(found);
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            {selectableMolecules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.descriptors.formula})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Section 1: Simulated Deep Learning Predictions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Simulated Deep Learning Predictions · {activeMolecule.name}
          </h2>
          <span className="text-xs font-mono text-amber-600 dark:text-amber-400">
            DEMO / SIMULATED MODEL OUTPUT
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {predictedCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{card.label}</span>
                  <span className="font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                    Conf. {card.confidence}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {card.value}
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {card.unit}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${card.accent}`}
                    style={{ width: `${Math.max(4, Math.min(100, card.progress))}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                {card.interpretation}
              </p>
            </div>
          ))}

          {/* Drug-Likeness Summary Card */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Overall Candidate Readiness</span>
                <span className="font-mono text-emerald-500">Summary</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                {descriptors.lipinskiPass && predictions.toxicityRisk === 'Low' ? (
                  <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                ) : predictions.toxicityRisk === 'High' ? (
                  <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
                )}
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {predictions.aiScore}
                  <span className="text-xs font-normal text-slate-400 ml-1">/ 100</span>
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                Composite score combining simulated drug-likeness ({predictions.drugLikeness.toFixed(2)}), oral bioavailability ({Math.round(predictions.bioavailability * 100)}%), solubility class ({predictions.solubilityClass}), and toxicity safety.
              </p>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500">
              TPSA {descriptors.tpsa} Å² · Complexity {descriptors.complexityScore}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Calculated Topological Descriptors & Lipinski Rule of 5 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Calculated Descriptors (Exact Topology)
            </h3>
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
              COMPUTED
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Molecular Weight', val: `${descriptors.molecularWeight} g/mol`, desc: 'Target ≤ 500 Da' },
              { label: 'H-Bond Donors', val: String(descriptors.hbd), desc: 'NH / OH groups (≤ 5)' },
              { label: 'H-Bond Acceptors', val: String(descriptors.hba), desc: 'N / O atoms (≤ 10)' },
              { label: 'Rotatable Bonds', val: String(descriptors.rotatableBonds), desc: 'Conformational flex (≤ 10)' },
              { label: 'Ring Count', val: `${descriptors.ringCount} (${descriptors.aromaticRingCount} arom.)`, desc: 'SSSR cyclic rings' },
              { label: 'Polar Surface (TPSA)', val: `${descriptors.tpsa} Å²`, desc: 'Permeability < 140 Å²' },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800"
              >
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                  {item.val}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Lipinski Rule Evaluation */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Lipinski&apos;s Rule of Five Evaluation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Standard oral drug-likeness heuristic (≤ 1 violation permitted)
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                descriptors.lipinskiPass
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {descriptors.lipinskiPass ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              <span>
                {descriptors.lipinskiPass ? 'PASS' : 'FAIL'} ({descriptors.lipinskiViolations} violation
                {descriptors.lipinskiViolations === 1 ? '' : 's'})
              </span>
            </span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {descriptors.lipinskiRules.map((rule) => (
              <div key={rule.label} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium text-slate-900 dark:text-slate-100">{rule.label}</div>
                  <div className="text-slate-500 dark:text-slate-400">Threshold: {rule.criterion}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                    {rule.actual}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium w-16 justify-end ${
                      rule.passed
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {rule.passed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Pass</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Fail</span>
                      </>
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Radar & Confidence Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Multi-Property Radar Profile
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Normalized 0–100 desirability profile across ADMET &amp; structural axes
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.22)" />
                <PolarAngleAxis dataKey="axis" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 10 }} />
                <Radar
                  name={activeMolecule.name}
                  dataKey="value"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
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
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Prediction Confidence &amp; Normalized Scores
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Simulated multi-task head confidence (%) vs normalized property score
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={confidenceBars} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="task" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Bar dataKey="score" name="Property Score" fill="#38BDF8" radius={[5, 5, 0, 0]} />
                <Bar dataKey="confidence" name="Model Confidence %" fill="#8B5CF6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};

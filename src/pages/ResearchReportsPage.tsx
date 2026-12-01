import React, { useMemo } from 'react';
import {
  FileDown,
  Printer,
  FileJson,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoleculeCanvas } from '../components/MoleculeCanvas';
import { downloadMolecularReportPdf } from '../services/pdfReportGenerator';

export const ResearchReportsPage: React.FC = () => {
  const { activeMolecule, setActiveMolecule, catalog, history, pushToast } = useApp();

  const selectableMolecules = useMemo(() => {
    const map = new Map(catalog.map((m) => [m.id, m]));
    history.forEach((m) => map.set(m.id, m));
    return Array.from(map.values());
  }, [catalog, history]);

  const handleDownloadPdf = () => {
    try {
      downloadMolecularReportPdf(activeMolecule);
      pushToast({
        title: 'PDF Research Report Generated',
        description: `Downloaded report for ${activeMolecule.name}.`,
        variant: 'success',
      });
    } catch {
      pushToast({
        title: 'PDF export failed',
        description: 'Use Print / Save PDF fallback if browser blocked download.',
        variant: 'error',
      });
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeMolecule, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moleculescape-${activeMolecule.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'JSON Data Exported',
      description: `Saved structural graph & predictions for ${activeMolecule.name}.`,
      variant: 'info',
    });
  };

  const { descriptors, predictions, representation } = activeMolecule;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="no-print rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="report-mol-select" className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Report Subject:
          </label>
          <select
            id="report-mol-select"
            value={activeMolecule.id}
            onChange={(e) => {
              const found = selectableMolecules.find((m) => m.id === e.target.value);
              if (found) setActiveMolecule(found);
            }}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            {selectableMolecules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.descriptors.formula})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print View</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </section>

      {/* Structured Scientific Report Document */}
      <article className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/80 p-6 sm:p-8 space-y-7 max-w-5xl">
        {/* Document Header */}
        <header className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
            MOLECULESCAPE RESEARCH REPORT · DEMO / SIMULATED MODEL OUTPUT
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1.5">
            MoleculeScape: Deep Learning-Based Molecular Representation and Novel Compound Property Prediction
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2">
            <span>Compound: <strong className="text-slate-800 dark:text-slate-200">{activeMolecule.name}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Formula: <strong className="font-mono text-slate-800 dark:text-slate-200">{descriptors.formula}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Generated: {new Date().toLocaleDateString()}</span>
          </div>
        </header>

        {/* 1. Molecule Information & Structure */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              1. Compound Identification &amp; SMILES
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeMolecule.description}
            </p>
            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900 font-mono text-xs text-slate-700 dark:text-slate-300 break-all">
              SMILES: {activeMolecule.smiles}
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
              <div>
                <span className="text-slate-500">Molecular Weight:</span>{' '}
                <span className="font-mono font-semibold tabular-nums">{descriptors.molecularWeight} g/mol</span>
              </div>
              <div>
                <span className="text-slate-500">Exact Mass:</span>{' '}
                <span className="font-mono font-semibold tabular-nums">{descriptors.exactMass} Da</span>
              </div>
              <div>
                <span className="text-slate-500">Atoms (Heavy / Total):</span>{' '}
                <span className="font-mono font-semibold tabular-nums">{descriptors.heavyAtomCount} / {descriptors.totalAtomCount}</span>
              </div>
              <div>
                <span className="text-slate-500">Bonds / Rings:</span>{' '}
                <span className="font-mono font-semibold tabular-nums">{descriptors.bondCount} / {descriptors.ringCount}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MoleculeCanvas
              graph={activeMolecule.graph}
              name={activeMolecule.name}
              formula={descriptors.formula}
            />
          </div>
        </section>

        {/* 2. Molecular Representation & Deep Learning Pipeline */}
        <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            2. Molecular Representation &amp; Deep Learning Pipeline Summary
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            The input SMILES sequence ({representation.smilesTokens.length} lexical tokens) was parsed into an undirected molecular graph comprising{' '}
            <strong>{descriptors.heavyAtomCount} atom nodes</strong> (8-dimensional feature tensors) and{' '}
            <strong>{descriptors.bondCount} chemical bond edges</strong> (5-dimensional bond tensors). Structural key hashing activated{' '}
            <strong>{representation.activeBitCount} of 128</strong> Morgan fingerprint bits, while the simulated Message Passing Neural Network readout pooled node states into a{' '}
            <strong>{representation.latentEmbedding.length}-dimensional</strong> latent representation vector.
          </p>
        </section>

        {/* 3. Predicted Properties & Interpretation */}
        <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              3. Calculated Descriptors &amp; Simulated Property Predictions
            </h3>
            <span className="text-[11px] font-mono text-amber-500">
              DEMO / SIMULATED MODEL OUTPUT
            </span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">Property</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">Origin</th>
                  <th className="py-2.5 px-3">Scientific Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                <tr>
                  <td className="py-2.5 px-3 font-medium">LogP</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums">{predictions.logP}</td>
                  <td className="py-2.5 px-3 text-amber-500 font-mono">Simulated ML</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                    {predictions.logP <= 3.5 ? 'Balanced lipophilicity favorable for passive membrane diffusion.' : 'High lipophilicity; monitor aqueous solubility.'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">Aqueous Solubility (LogS)</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums">{predictions.solubilityLogS} ({predictions.solubilityClass})</td>
                  <td className="py-2.5 px-3 text-amber-500 font-mono">Simulated ML</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                    Solubility index {predictions.solubilityScore}/100 indicating {predictions.solubilityClass.toLowerCase()} dissolution behavior.
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">Drug-Likeness Score</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums">{predictions.drugLikeness.toFixed(2)} / 1.00</td>
                  <td className="py-2.5 px-3 text-amber-500 font-mono">Simulated ML</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                    Quantitative estimate aligned with oral small-molecule property space.
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">Bioavailability</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums">{Math.round(predictions.bioavailability * 100)}%</td>
                  <td className="py-2.5 px-3 text-amber-500 font-mono">Simulated ML</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                    Estimated oral fraction absorbed given TPSA ({descriptors.tpsa} Å²) and rotatable bonds ({descriptors.rotatableBonds}).
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">HBD / HBA / Rot. Bonds</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums">{descriptors.hbd} / {descriptors.hba} / {descriptors.rotatableBonds}</td>
                  <td className="py-2.5 px-3 text-emerald-500 font-mono">Calculated</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                    Exact count of hydrogen bond donors, acceptors, and freely rotatable bonds.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Drug-Likeness, Toxicity & Conclusion */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              4. Drug-Likeness &amp; Lipinski Analysis
            </h3>
            <div className="flex items-center gap-2 text-xs font-medium">
              <CheckCircle2
                className={`w-4 h-4 ${descriptors.lipinskiPass ? 'text-emerald-500' : 'text-rose-500'}`}
              />
              <span>
                {descriptors.lipinskiPass
                  ? `Passes Lipinski Rule of Five (${descriptors.lipinskiViolations} violation${descriptors.lipinskiViolations === 1 ? '' : 's'}).`
                  : `Fails Lipinski Rule of Five (${descriptors.lipinskiViolations} violations).`}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              With a molecular weight of {descriptors.molecularWeight} g/mol, {descriptors.hbd} donors, and {descriptors.hba} acceptors, the compound demonstrates{' '}
              {descriptors.lipinskiPass ? 'favorable oral drug-likeness parameters.' : 'physicochemical deviations requiring lead optimization.'}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              5. Toxicity Assessment &amp; Conclusion
            </h3>
            <div className="flex items-center gap-2 text-xs font-medium">
              {predictions.toxicityRisk === 'Low' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : predictions.toxicityRisk === 'Moderate' ? (
                <AlertTriangle className="w-4 h-4 text-amber-500" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-rose-500" />
              )}
              <span>
                Predicted Toxicity Risk: {predictions.toxicityRisk} ({Math.round(predictions.toxicityProbability * 100)}% alert index)
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              In summary, {activeMolecule.name} achieves a composite AI readiness score of {predictions.aiScore}/100 (model confidence {Math.round(predictions.confidence * 100)}%). All ML predictions shown here are simulated for undergraduate deep learning demonstration and must be validated experimentally.
            </p>
          </div>
        </section>
      </article>
    </div>
  );
};

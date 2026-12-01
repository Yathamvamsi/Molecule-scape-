import React, { useState, useRef } from 'react';
import {
  Play,
  RotateCcw,
  AlertCircle,
  ArrowRight,
  Network,
  Activity,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SAMPLE_COMPOUNDS } from '../data/sampleCompounds';
import { validateSmilesInput } from '../services/chemistryEngine';
import { MoleculeScapeApiClient } from '../services/apiClient';
import { AtomNode, PipelineStageInfo } from '../types/molecule';
import { MoleculeCanvas } from '../components/MoleculeCanvas';
import { BASE_PIPELINE_STAGES, PipelineVisualizer } from '../components/PipelineVisualizer';

export const MolecularAnalysisPage: React.FC = () => {
  const {
    activeMolecule,
    addAnalyzedMolecule,
    navigate,
    settings,
    pushToast,
  } = useApp();

  const [moleculeName, setMoleculeName] = useState(activeMolecule.name);
  const [smilesInput, setSmilesInput] = useState(activeMolecule.smiles);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    SAMPLE_COMPOUNDS.find((c) => c.smiles === activeMolecule.smiles)?.id || ''
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedAtom, setSelectedAtom] = useState<AtomNode | null>(null);
  const [stages, setStages] = useState<PipelineStageInfo[]>(() =>
    BASE_PIPELINE_STAGES.map((s) => ({ ...s, status: 'completed', durationMs: 14 + s.id * 6 }))
  );

  const runTokenRef = useRef(0);

  const handleSelectSample = (id: string) => {
    setSelectedPresetId(id);
    setErrorMsg(null);
    const preset = SAMPLE_COMPOUNDS.find((c) => c.id === id);
    if (preset) {
      setMoleculeName(preset.name);
      setSmilesInput(preset.smiles);
    }
  };

  const handleClear = () => {
    setMoleculeName('');
    setSmilesInput('');
    setSelectedPresetId('');
    setErrorMsg(null);
    setSelectedAtom(null);
    setStages(BASE_PIPELINE_STAGES.map((s) => ({ ...s, status: 'idle' })));
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    const validation = validateSmilesInput(smilesInput);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Invalid SMILES string.');
      return;
    }

    const token = ++runTokenRef.current;
    setIsAnalyzing(true);
    setSelectedAtom(null);

    const preset = SAMPLE_COMPOUNDS.find(
      (c) => c.smiles.trim() === smilesInput.trim() || c.id === selectedPresetId
    );

    if (settings.animatePipeline) {
      setStages(BASE_PIPELINE_STAGES.map((s) => ({ ...s, status: 'idle' })));
      for (let i = 0; i < BASE_PIPELINE_STAGES.length; i++) {
        if (runTokenRef.current !== token) return;
        setStages((prev) =>
          prev.map((st, idx) =>
            idx === i ? { ...st, status: 'running' } : idx < i ? { ...st, status: 'completed' } : st
          )
        );
        await new Promise((res) => setTimeout(res, 150));
        if (runTokenRef.current !== token) return;
        setStages((prev) =>
          prev.map((st, idx) =>
            idx === i ? { ...st, status: 'completed', durationMs: 18 + idx * 7 } : st
          )
        );
      }
    }

    try {
      const result = await MoleculeScapeApiClient.analyzeMolecule(
        {
          name: moleculeName.trim() || preset?.name || `Compound ${smilesInput.trim().slice(0, 10)}`,
          smiles: smilesInput.trim(),
          category: preset?.category,
          description: preset?.description,
          isCustom: !preset,
        },
        settings
      );

      if (!settings.animatePipeline) {
        setStages(
          BASE_PIPELINE_STAGES.map((s) => ({ ...s, status: 'completed', durationMs: 14 + s.id * 5 }))
        );
      }

      addAnalyzedMolecule(result.molecule);
      pushToast({
        title: `Analyzed ${result.molecule.name}`,
        description: result.notice || `${result.molecule.descriptors.heavyAtomCount} nodes · ${result.molecule.descriptors.bondCount} edges extracted.`,
        variant: result.usedFallback ? 'warning' : 'success',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to analyze molecule.');
    } finally {
      if (runTokenRef.current === token) {
        setIsAnalyzing(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Panel & Core Sample Pills */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Molecular Input &amp; Pipeline Execution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Enter a molecule name and SMILES notation, or select a benchmark compound to execute the 8-stage pipeline.
            </p>
          </div>
          <span className="text-xs font-mono text-amber-600 dark:text-amber-400">
            DEMO / SIMULATED MODEL OUTPUT
          </span>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <label
                htmlFor="mol-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Molecule Name
              </label>
              <input
                id="mol-name"
                type="text"
                value={moleculeName}
                onChange={(e) => setMoleculeName(e.target.value)}
                placeholder="e.g. Aspirin"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="mol-smiles"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                SMILES Notation
              </label>
              <input
                id="mol-smiles"
                type="text"
                value={smilesInput}
                onChange={(e) => {
                  setSmilesInput(e.target.value);
                  setSelectedPresetId('');
                  setErrorMsg(null);
                }}
                placeholder="e.g. CC(=O)OC1=CC=CC=C1C(=O)O"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="mol-preset"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Sample Molecule Preset
              </label>
              <select
                id="mol-preset"
                value={selectedPresetId}
                onChange={(e) => handleSelectSample(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500"
              >
                <option value="">Select sample molecule...</option>
                {SAMPLE_COMPOUNDS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.category.split('·')[0].trim()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick-pick sample buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
              Quick Samples:
            </span>
            {SAMPLE_COMPOUNDS.filter((c) => c.isCoreSample).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectSample(c.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedPresetId === c.id || smilesInput.trim() === c.smiles
                    ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClear}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear</span>
            </button>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isAnalyzing ? 'Analyzing Pipeline...' : 'Analyze Molecule'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Animated 8-Stage Deep Learning Pipeline */}
      <PipelineVisualizer
        stages={stages}
        atomCount={activeMolecule.descriptors.heavyAtomCount}
        bondCount={activeMolecule.descriptors.bondCount}
      />

      {/* Structure Visualization & Extracted Molecular Descriptors */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <MoleculeCanvas
            graph={activeMolecule.graph}
            name={activeMolecule.name}
            formula={activeMolecule.descriptors.formula}
            initialShowIndices={settings.showAtomIndices}
            showHydrogens={settings.showImplicitHydrogens}
            highlightedAtomIndex={selectedAtom?.index ?? null}
            onSelectAtom={setSelectedAtom}
          />
          {selectedAtom && (
            <div className="mt-3 p-3.5 rounded-xl border border-cyan-500/35 bg-cyan-500/5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="font-semibold text-cyan-600 dark:text-cyan-300">
                  Selected Graph Node: Atom #{selectedAtom.index} ({selectedAtom.symbol})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAtom(null)}
                  className="text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  Clear selection
                </button>
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                Feature Vector x_{selectedAtom.index} = [{selectedAtom.featureVector.join(', ')}]
              </div>
            </div>
          )}
        </div>

        {/* Extracted Descriptors + Quick Predictions */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {activeMolecule.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {activeMolecule.category}
                </p>
              </div>
              <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">
                {activeMolecule.descriptors.formula}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              {activeMolecule.description}
            </p>

            {/* Calculated Structural Metrics */}
            <div className="mt-4">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                Calculated Structural Properties (Actual Topology)
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/70">
                  <span className="text-slate-500 dark:text-slate-400">Mol. Weight</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {activeMolecule.descriptors.molecularWeight} g/mol
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/70">
                  <span className="text-slate-500 dark:text-slate-400">Heavy / Total Atoms</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {activeMolecule.descriptors.heavyAtomCount} / {activeMolecule.descriptors.totalAtomCount}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/70">
                  <span className="text-slate-500 dark:text-slate-400">Bonds / Rings</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {activeMolecule.descriptors.bondCount} / {activeMolecule.descriptors.ringCount}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/70">
                  <span className="text-slate-500 dark:text-slate-400">HBD / HBA</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {activeMolecule.descriptors.hbd} / {activeMolecule.descriptors.hba}
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Property Highlights */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  Simulated GNN Property Predictions
                </span>
                <span className="font-mono text-amber-500">DEMO OUTPUT</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">LogP</div>
                  <div className="text-sm font-mono font-semibold tabular-nums text-cyan-600 dark:text-cyan-400 mt-0.5">
                    {activeMolecule.predictions.logP}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Drug-Like</div>
                  <div className="text-sm font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {activeMolecule.predictions.drugLikeness.toFixed(2)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Toxicity</div>
                  <div className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {activeMolecule.predictions.toxicityRisk}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Downstream Workflow Actions */}
          <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate('prediction')}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-cyan-500/12 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Predictions</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('representation')}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-violet-500/12 text-violet-600 dark:text-violet-300 hover:bg-violet-500/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Network className="w-3.5 h-3.5" />
              <span>Graph Vectors</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('reports')}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>
          </div>
        </div>
      </section>

      {/* Molecular Graph Explanation Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-600 dark:text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>How the Molecular Graph Represents {activeMolecule.name}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              In Graph Neural Networks, each heavy atom is encoded as a <strong>Node (V)</strong> with an 8-dimensional chemical feature vector, and each covalent or aromatic bond is encoded as an <strong>Edge (E)</strong> with a 5-dimensional bond tensor. Message passing updates each atom&apos;s latent embedding based on its bonded neighbors before global readout predicts compound properties.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('representation')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Inspect Matrices &amp; Fingerprints</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
};

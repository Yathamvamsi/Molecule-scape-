import React from 'react';
import {
  FlaskConical,
  Binary,
  Network,
  Cpu,
  Layers,
  BrainCircuit,
  Sparkles,
  BarChart3,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { PipelineStageInfo } from '../types/molecule';

export const BASE_PIPELINE_STAGES: Omit<PipelineStageInfo, 'status'>[] = [
  {
    id: 1,
    key: 'input',
    title: 'Molecular Input',
    shortDesc: 'Ingest chemical name & SMILES string',
    detail: 'Validates structural notation and prepares tokenization buffer.',
  },
  {
    id: 2,
    key: 'smiles',
    title: 'SMILES Parsing',
    shortDesc: 'Lexical & valence graph parsing',
    detail: 'Decodes atomic symbols, ring closures, branches, and bond orders.',
  },
  {
    id: 3,
    key: 'graph',
    title: 'Molecular Graph Construction',
    shortDesc: 'Atoms = Nodes · Chemical Bonds = Edges',
    detail: 'Constructs undirected multigraph G = (V, E) with adjacency matrix.',
  },
  {
    id: 4,
    key: 'features',
    title: 'Molecular Feature Extraction',
    shortDesc: '8-D atom & 5-D bond feature tensors',
    detail: 'Encodes atomic number, degree, hybridization, formal charge, and aromaticity.',
  },
  {
    id: 5,
    key: 'representation',
    title: 'Molecular Representation Learning',
    shortDesc: 'Message passing & neighborhood aggregation',
    detail: 'Propagates node states across k-hop chemical neighborhoods into 128-bit & 32-D latent space.',
  },
  {
    id: 6,
    key: 'model',
    title: 'Deep Learning Model',
    shortDesc: 'Simulated GNN / MPNN multi-task readout',
    detail: 'Global attention pooling over learned node embeddings (DEMO simulation).',
  },
  {
    id: 7,
    key: 'prediction',
    title: 'Property Prediction',
    shortDesc: 'Multi-task regression & classification heads',
    detail: 'Estimates LogP, LogS solubility, toxicity risk, drug-likeness, and bioavailability.',
  },
  {
    id: 8,
    key: 'visualization',
    title: 'Result Visualization',
    shortDesc: 'Interactive descriptors & ADMET charts',
    detail: 'Populates structural canvas, radar charts, and exportable scientific report.',
  },
];

const STAGE_ICONS = [
  FlaskConical,
  Binary,
  Network,
  Layers,
  Cpu,
  BrainCircuit,
  Sparkles,
  BarChart3,
];

interface PipelineVisualizerProps {
  stages: PipelineStageInfo[];
  atomCount: number;
  bondCount: number;
}

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({
  stages,
  atomCount,
  bondCount,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Deep Learning Analysis Pipeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Graph representation workflow · Atoms = Nodes ({atomCount}) · Chemical Bonds = Edges ({bondCount})
          </p>
        </div>
        <span className="text-xs font-mono text-amber-600 dark:text-amber-400">
          DEMO / SIMULATED PIPELINE
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {stages.map((stage, idx) => {
          const Icon = STAGE_ICONS[idx % STAGE_ICONS.length];
          const isRunning = stage.status === 'running';
          const isDone = stage.status === 'completed';

          return (
            <div
              key={stage.key}
              className={`relative flex flex-col justify-between p-3.5 rounded-lg border transition-all duration-200 ${
                isRunning
                  ? 'border-cyan-500/70 bg-cyan-500/10'
                  : isDone
                  ? 'border-emerald-500/35 bg-emerald-500/5'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center ${
                        isRunning
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : isDone
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      Stage {stage.id}
                    </span>
                  </div>

                  {isRunning ? (
                    <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                  ) : isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </div>

                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {stage.title}
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {stage.shortDesc}
                </p>
              </div>

              <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/70 text-[11px] font-mono">
                <span
                  className={
                    isRunning
                      ? 'text-cyan-500 dark:text-cyan-400'
                      : isDone
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500'
                  }
                >
                  {isRunning ? 'Processing...' : isDone ? 'Completed' : 'Standby'}
                </span>
                {stage.durationMs && isDone ? (
                  <span className="text-slate-500 tabular-nums">{stage.durationMs} ms</span>
                ) : (
                  idx < stages.length - 1 && (
                    <ArrowRight className="w-3 h-3 text-slate-500/60 hidden lg:inline" />
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

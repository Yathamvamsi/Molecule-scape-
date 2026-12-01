import React, { useState } from 'react';
import { BookOpen, BarChart3, ArrowRight, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';

const ACTUAL_VS_PREDICTED = [
  { actual: -4.8, predicted: -4.55, compound: 'Warfarin' },
  { actual: -3.9, predicted: -4.1, compound: 'Curcumin' },
  { actual: -3.4, predicted: -3.25, compound: 'Ibuprofen' },
  { actual: -2.6, predicted: -2.72, compound: 'Resveratrol' },
  { actual: -2.1, predicted: -1.95, compound: 'Lidocaine' },
  { actual: -1.65, predicted: -1.78, compound: 'Aspirin' },
  { actual: -1.1, predicted: -0.95, compound: 'Paracetamol' },
  { actual: -0.85, predicted: -1.02, compound: 'Caffeine' },
  { actual: -0.3, predicted: -0.42, compound: 'Nicotine' },
  { actual: 0.45, predicted: 0.38, compound: 'Glucose' },
  { actual: 0.85, predicted: 0.72, compound: 'Ethanol' },
];

const ERROR_DISTRIBUTION = [
  { bin: '-0.75', count: 3 },
  { bin: '-0.50', count: 8 },
  { bin: '-0.25', count: 22 },
  { bin: '0.00', count: 38 },
  { bin: '+0.25', count: 21 },
  { bin: '+0.50', count: 7 },
  { bin: '+0.75', count: 2 },
];

const BENCHMARK_TASKS = [
  { task: 'ESOL Aqueous Solubility (LogS)', type: 'Regression', metric: 'RMSE / R²', value: '0.54 / 0.89' },
  { task: 'Lipophilicity (Octanol/Water LogP)', type: 'Regression', metric: 'MAE / R²', value: '0.38 / 0.87' },
  { task: 'BBBP Permeability', type: 'Binary Class.', metric: 'ROC-AUC / Acc', value: '0.93 / 91.4%' },
  { task: 'ClinTox Toxicity Screening', type: 'Binary Class.', metric: 'ROC-AUC / Acc', value: '0.90 / 89.2%' },
];

export const ModelInfoPage: React.FC = () => {
  const [section, setSection] = useState<'methodology' | 'evaluation'>('methodology');

  return (
    <div className="space-y-6">
      {/* Switcher */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Deep Learning Architecture &amp; Model Evaluation
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Technical documentation for the final-year undergraduate project viva &amp; methodology review.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSection('methodology')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              section === 'methodology'
                ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Methodology &amp; Architecture</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('evaluation')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              section === 'evaluation'
                ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Model Evaluation (Demo)</span>
          </button>
        </div>
      </section>

      {section === 'methodology' ? (
        <div className="space-y-6">
          {/* Architecture Pipeline Diagram */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Proposed Multi-Task Graph Neural Network Architecture
            </h3>
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[760px] flex items-center justify-between gap-2">
                {[
                  { title: 'SMILES / Input', sub: '1D Chemical Notation' },
                  { title: 'Molecular Graph', sub: 'G = (V, E) Topology' },
                  { title: 'Atom & Bond Features', sub: 'X ∈ ℝ^(N×8), E ∈ ℝ^(M×5)' },
                  { title: 'GNN / GCN / MPNN', sub: '3× Message Passing' },
                  { title: 'Molecular Embedding', sub: 'Attention Readout (z ∈ ℝ³²)' },
                  { title: 'Multi-Task MLP', sub: 'Shared Dense Layers' },
                  { title: 'Property Predictions', sub: 'LogP, LogS, Tox, QED' },
                ].map((block, idx, arr) => (
                  <React.Fragment key={block.title}>
                    <div className="flex-1 p-3 rounded-lg border border-cyan-500/30 bg-cyan-500/5 text-center">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {block.title}
                      </div>
                      <div className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 mt-1">
                        {block.sub}
                      </div>
                    </div>
                    {idx < arr.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </section>

          {/* Problem Statement, Objective & Pipeline Explanations */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                title: 'Problem Statement',
                body: 'Traditional wet-lab ADMET screening and density functional theory (DFT) simulations are expensive and slow when evaluating millions of candidate molecules. Fixed-length hand-crafted descriptors often miss non-local graph topology and stereoelectronic interactions.',
              },
              {
                title: 'Project Objective',
                body: 'Design an interactive molecular intelligence platform demonstrating how Graph Neural Networks transform SMILES notations into rich topological graph representations to predict physicochemical, solubility, toxicity, and drug-likeness properties.',
              },
              {
                title: 'SMILES Processing & Molecular Graph Construction',
                body: 'SMILES strings are parsed using OpenChemLib/RDKit cheminformatics kernels into undirected chemical graphs where heavy atoms form vertices V and covalent/aromatic bonds form edges E, preserving ring membership and valences.',
              },
              {
                title: 'Feature Extraction & Molecular Representation',
                body: 'Each atom node encodes atomic number, degree, implicit hydrogens, formal charge, hybridization, and aromaticity. Parallel 128-bit circular fingerprints capture substructure motifs alongside learned continuous latent embeddings.',
              },
              {
                title: 'Deep Learning Methods Covered',
                body: 'Compares Graph Convolutional Networks (GCN), Message Passing Neural Networks (MPNN) incorporating edge bond features, circular Morgan Fingerprints (ECFP), and Multi-Task Learning heads sharing a common molecular latent space.',
              },
              {
                title: 'Property Prediction & Evaluation Metrics',
                body: 'Regression tasks (LogP, LogS) are evaluated via Mean Absolute Error (MAE), Root Mean Squared Error (RMSE), and R², while classification tasks (Toxicity, BBBP) use Accuracy and Area Under the ROC Curve (ROC-AUC).',
              },
              {
                title: 'Current Limitations',
                body: 'The frontend prototype executes real topological descriptor computation in-browser paired with deterministic simulated GNN outputs (DEMO MODE). Live trained PyTorch weights require connecting an external FastAPI inference server.',
              },
              {
                title: 'Future Scope',
                body: 'Integrate 3D equivariant SE(3) molecular conformers, protein-ligand docking affinity estimation, generative diffusion/VAE molecular synthesis, and live PyTorch Geometric weights via the Settings API connector.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5"
              >
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong className="text-amber-600 dark:text-amber-400 font-mono">DEMONSTRATION EVALUATION METRICS:</strong>{' '}
              The validation figures, parity plot, and residual distribution below illustrate target benchmark performance for a multi-task MPNN architecture trained on MoleculeNet-style splits and do not represent live server inference telemetry.
            </p>
          </div>

          {/* Performance Cards */}
          <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'MAE (LogP / LogS)', val: '0.38', sub: 'Mean Absolute Error' },
              { label: 'RMSE', val: '0.54', sub: 'Root Mean Sq. Error' },
              { label: 'R² Score', val: '0.89', sub: 'Explained Variance' },
              { label: 'Class. Accuracy', val: '91.4%', sub: 'Binary ADMET Tasks' },
              { label: 'ROC-AUC', val: '0.93', sub: 'Discrimination Index' },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-4"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 mt-1.5">
                  {m.val}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{m.sub}</div>
              </div>
            ))}
          </section>

          {/* Charts: Actual vs Predicted + Error Distribution */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Actual vs. Predicted LogS Parity Plot (Demo Benchmark)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
                Diagonal alignment indicates close agreement between experimental and predicted solubility
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                    <XAxis type="number" dataKey="actual" name="Actual LogS" domain={[-5.5, 1.5]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <YAxis type="number" dataKey="predicted" name="Predicted LogS" domain={[-5.5, 1.5]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#F1F5F9',
                      }}
                    />
                    <ReferenceLine
                      segment={[
                        { x: -5, y: -5 },
                        { x: 1, y: 1 },
                      ]}
                      stroke="#10B981"
                      strokeDasharray="4 4"
                    />
                    <Scatter name="Test Compounds" data={ACTUAL_VS_PREDICTED} fill="#22D3EE" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Prediction Error (Residual) Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
                Zero-centered Gaussian residual distribution across validation batch (n = 101)
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ERROR_DISTRIBUTION} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                    <XAxis dataKey="bin" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#F1F5F9',
                      }}
                    />
                    <Bar dataKey="count" name="Sample Count" fill="#8B5CF6" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Per-Task Benchmark Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Multi-Task Validation Summary (Demonstration Reference)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4">Benchmark Task</th>
                    <th className="py-2.5 px-4">Learning Objective</th>
                    <th className="py-2.5 px-4">Metrics</th>
                    <th className="py-2.5 pl-4 text-right">Demo Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {BENCHMARK_TASKS.map((row) => (
                    <tr key={row.task}>
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">{row.task}</td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{row.type}</td>
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">{row.metric}</td>
                      <td className="py-3 pl-4 text-right font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

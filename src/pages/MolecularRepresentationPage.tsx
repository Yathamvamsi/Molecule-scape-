import React, { useMemo, useState } from 'react';
import {
  Network,
  Grid3X3,
  Layers,
  Cpu,
  BrainCircuit,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { MoleculeCanvas } from '../components/MoleculeCanvas';

type RepTab = 'graph' | 'fingerprints' | 'features' | 'embeddings' | 'deep-learning';

const TABS: { id: RepTab; label: string; icon: React.ElementType }[] = [
  { id: 'graph', label: 'Molecular Graph', icon: Network },
  { id: 'fingerprints', label: 'Fingerprints', icon: Grid3X3 },
  { id: 'features', label: 'Feature Extraction', icon: Layers },
  { id: 'embeddings', label: 'Embeddings', icon: Cpu },
  { id: 'deep-learning', label: 'Deep Learning', icon: BrainCircuit },
];

export const MolecularRepresentationPage: React.FC = () => {
  const { activeMolecule, setActiveMolecule, catalog, history } = useApp();
  const [activeTab, setActiveTab] = useState<RepTab>('graph');
  const [highlightedAtom, setHighlightedAtom] = useState<number | null>(null);

  const selectableMolecules = useMemo(() => {
    const map = new Map(catalog.map((m) => [m.id, m]));
    history.forEach((m) => map.set(m.id, m));
    return Array.from(map.values());
  }, [catalog, history]);

  const latentChartData = useMemo(
    () =>
      activeMolecule.representation.latentEmbedding.map((val, idx) => ({
        dim: `z${idx + 1}`,
        value: val,
      })),
    [activeMolecule]
  );

  const embeddingSpaceData = useMemo(() => {
    return selectableMolecules.map((m) => ({
      name: m.name,
      x: m.representation.embedding2D.x,
      y: m.representation.embedding2D.y,
      isActive: m.id === activeMolecule.id,
      drugLikeness: m.predictions.drugLikeness,
    }));
  }, [selectableMolecules, activeMolecule.id]);

  return (
    <div className="space-y-6">
      {/* Header & Molecule Selector */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Machine-Readable Molecular Representation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Step-by-step transformation from chemical structure to SMILES tokens, molecular graph G=(V,E), feature tensors, fingerprints, and latent embeddings.
            </p>
          </div>
          <div className="min-w-[220px]">
            <label htmlFor="rep-mol-select" className="sr-only">
              Select molecule
            </label>
            <select
              id="rep-mol-select"
              value={activeMolecule.id}
              onChange={(e) => {
                const found = selectableMolecules.find((m) => m.id === e.target.value);
                if (found) setActiveMolecule(found);
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              {selectableMolecules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.descriptors.formula})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interactive Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 mt-5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top Row: Original Molecule + SMILES Tokenization */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <MoleculeCanvas
            graph={activeMolecule.graph}
            name={`1. Original Structure · ${activeMolecule.name}`}
            formula={activeMolecule.descriptors.formula}
            initialShowIndices={true}
            highlightedAtomIndex={highlightedAtom}
            onSelectAtom={(a) => setHighlightedAtom(a ? a.index : null)}
          />
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              2. SMILES Tokenization &amp; Graph Summary
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              SMILES (Simplified Molecular-Input Line-Entry System) serializes a 2D molecular graph into a 1D string using depth-first traversal. Atoms, aromatic rings, bond orders, branches, and ring closures are tokenized before graph construction.
            </p>

            <div className="mt-4 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-mono text-slate-500 mb-2">
                Canonical SMILES Token Stream ({activeMolecule.representation.smilesTokens.length} tokens)
              </div>
              <div className="flex flex-wrap gap-1 font-mono text-sm">
                {activeMolecule.representation.smilesTokens.map((t, idx) => {
                  const color =
                    t.type === 'aromatic'
                      ? 'text-sky-400 bg-sky-500/10'
                      : t.type === 'atom'
                      ? 'text-emerald-500 bg-emerald-500/10'
                      : t.type === 'bond'
                      ? 'text-amber-500 bg-amber-500/10'
                      : t.type === 'ring'
                      ? 'text-violet-400 bg-violet-500/10'
                      : 'text-slate-500 dark:text-slate-400 bg-slate-200/60 dark:bg-slate-800';
                  return (
                    <span key={idx} className={`px-1.5 py-0.5 rounded ${color}`}>
                      {t.token}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Nodes |V|</div>
                <div className="text-lg font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {activeMolecule.graph.nodes.length}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Edges |E|</div>
                <div className="text-lg font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {activeMolecule.graph.edges.length}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Active Bits</div>
                <div className="text-lg font-mono font-bold tabular-nums text-cyan-600 dark:text-cyan-400 mt-0.5">
                  {activeMolecule.representation.activeBitCount}/128
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400">Latent Dim</div>
                <div className="text-lg font-mono font-bold tabular-nums text-violet-600 dark:text-violet-400 mt-0.5">
                  {activeMolecule.representation.latentEmbedding.length}-D
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tab Content */}
      {activeTab === 'graph' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              3. Molecular Graph Construction: G = (V, E)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed max-w-3xl">
              Unlike images or plain text, molecules have no fixed orientation or grid. By modeling <strong>Atoms as Nodes (V)</strong> and <strong>Chemical Bonds as Edges (E)</strong>, a Graph Neural Network stays invariant to atom ordering and rotation. Click any node row below to highlight that atom on the structure canvas above.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Graph Nodes (Atoms) · {activeMolecule.graph.nodes.length} entries
              </h4>
              <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="py-2 px-3">Idx</th>
                      <th className="py-2 px-3">Atom</th>
                      <th className="py-2 px-3">Deg</th>
                      <th className="py-2 px-3">Hyb.</th>
                      <th className="py-2 px-3">Ring / Arom</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 font-mono">
                    {activeMolecule.graph.nodes.map((node) => (
                      <tr
                        key={node.index}
                        onClick={() => setHighlightedAtom(node.index)}
                        className={`cursor-pointer transition-colors ${
                          highlightedAtom === node.index
                            ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2 px-3 tabular-nums">#{node.index}</td>
                        <td className="py-2 px-3 font-semibold">{node.symbol}</td>
                        <td className="py-2 px-3 tabular-nums">{node.degree}</td>
                        <td className="py-2 px-3">{node.hybridization}</td>
                        <td className="py-2 px-3">
                          {node.isAromatic ? 'Aromatic' : node.isInRing ? 'Aliphatic Ring' : 'Chain'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Graph Edges (Chemical Bonds) · {activeMolecule.graph.edges.length} entries
              </h4>
              <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="py-2 px-3">Edge</th>
                      <th className="py-2 px-3">Pair (u → v)</th>
                      <th className="py-2 px-3">Order</th>
                      <th className="py-2 px-3">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 font-mono">
                    {activeMolecule.graph.edges.map((edge) => {
                      const u = activeMolecule.graph.nodes[edge.source];
                      const v = activeMolecule.graph.nodes[edge.target];
                      return (
                        <tr key={edge.index} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2 px-3 tabular-nums">e{edge.index}</td>
                          <td className="py-2 px-3 tabular-nums">
                            {u?.symbol}#{edge.source} — {v?.symbol}#{edge.target}
                          </td>
                          <td className="py-2 px-3 tabular-nums">{edge.order}</td>
                          <td className="py-2 px-3">
                            {edge.isAromatic
                              ? 'Aromatic'
                              : edge.order === 2
                              ? 'Double'
                              : edge.order === 3
                              ? 'Triple'
                              : 'Single'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'fingerprints' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                4. Molecular Fingerprint Representation (128-Bit Structural Bit Vector)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
                Circular fingerprints (such as Morgan / ECFP) hash each atom&apos;s local chemical neighborhood into a fixed-length binary vector. Each active cyan cell (<code className="font-mono">1</code>) marks the presence of a specific substructure motif, making it immediately readable by classical ML and hybrid neural networks.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
              Density: {Math.round((activeMolecule.representation.activeBitCount / 128) * 100)}% ({activeMolecule.representation.activeBitCount} / 128 active bits)
            </div>
          </div>

          <div className="grid grid-cols-16 gap-1.5 p-4 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
            {activeMolecule.representation.morganFingerprintBits.map((bit, idx) => (
              <div
                key={idx}
                title={`Bit #${idx}: ${bit}`}
                className={`h-6 rounded-sm flex items-center justify-center text-[10px] font-mono tabular-nums transition-colors ${
                  bit === 1
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-slate-200/80 dark:bg-slate-800/80 text-slate-400 dark:text-slate-600'
                }`}
              >
                {bit}
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'features' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              5. Node &amp; Edge Feature Vector Extraction
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
              Before entering a Graph Convolutional or Message Passing layer, every atom node is converted into an 8-dimensional numerical vector <code className="font-mono">X ∈ ℝ^(|V|×8)</code> and every chemical bond into a 5-dimensional edge vector <code className="font-mono">E ∈ ℝ^(|E|×5)</code>.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Atom Feature Matrix X ([AtomicNo/53, Degree/4, ImplicitH/4, Charge, Aromatic, InRing, sp2, Heteroatom])
            </h4>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 max-h-80">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 sticky top-0">
                  <tr>
                    <th className="py-2 px-3">Node</th>
                    <th className="py-2 px-3">Z/53</th>
                    <th className="py-2 px-3">Deg/4</th>
                    <th className="py-2 px-3">H/4</th>
                    <th className="py-2 px-3">Chg</th>
                    <th className="py-2 px-3">Arom</th>
                    <th className="py-2 px-3">Ring</th>
                    <th className="py-2 px-3">sp2</th>
                    <th className="py-2 px-3">Hetero</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 tabular-nums">
                  {activeMolecule.graph.nodes.map((node) => (
                    <tr key={node.index} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-semibold text-cyan-600 dark:text-cyan-400">
                        {node.symbol}#{node.index}
                      </td>
                      {node.featureVector.map((v, i) => (
                        <td key={i} className="py-2 px-3 text-slate-700 dark:text-slate-300">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Bond Feature Matrix E ([Single, Double, Triple, Aromatic, InRing])
            </h4>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 max-h-64">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 sticky top-0">
                  <tr>
                    <th className="py-2 px-3">Edge</th>
                    <th className="py-2 px-3">Single</th>
                    <th className="py-2 px-3">Double</th>
                    <th className="py-2 px-3">Triple</th>
                    <th className="py-2 px-3">Aromatic</th>
                    <th className="py-2 px-3">InRing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 tabular-nums">
                  {activeMolecule.graph.edges.slice(0, 14).map((edge) => (
                    <tr key={edge.index} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-semibold text-violet-600 dark:text-violet-400">
                        ({edge.source}–{edge.target})
                      </td>
                      {edge.featureVector.map((v, i) => (
                        <td key={i} className="py-2 px-3 text-slate-700 dark:text-slate-300">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'embeddings' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              6. Learned 32-D Latent Embedding Vector (DEMO)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
              Graph readout pools all updated atom vectors into one fixed-length 32-dimensional molecular embedding z ∈ [-1, 1]³².
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={latentChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="dim" tick={{ fill: '#94A3B8', fontSize: 9 }} interval={3} axisLine={false} />
                  <YAxis domain={[-1, 1]} tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} />
                  <ReferenceLine y={0} stroke="#475569" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                  />
                  <Bar dataKey="value" name="Latent Activation" radius={[2, 2, 0, 0]}>
                    {latentChartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.value >= 0 ? '#22D3EE' : '#8B5CF6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              7. 2D Latent Space Projection (t-SNE / UMAP Style)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
              Highlights where {activeMolecule.name} (cyan) maps relative to reference compounds in embedding space.
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 14, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis type="number" dataKey="x" name="Latent Dim 1" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} />
                  <YAxis type="number" dataKey="y" name="Latent Dim 2" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                    formatter={(val, name) => [val, name]}
                  />
                  <Scatter name="Compounds" data={embeddingSpaceData}>
                    {embeddingSpaceData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.isActive ? '#22D3EE' : '#64748B'}
                        r={entry.isActive ? 8 : 5}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'deep-learning' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              8. How Graph Deep Learning Learns from {activeMolecule.name}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
              An undergraduate-friendly walkthrough of how a Message Passing Neural Network (MPNN) converts {activeMolecule.name}&apos;s {activeMolecule.graph.nodes.length} atoms and {activeMolecule.graph.edges.length} bonds into property predictions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <div className="text-xs font-mono text-cyan-500 mb-1.5">Step A · Message Passing</div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Neighborhood Aggregation
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Each atom exchanges messages with its directly bonded neighbors. After 3 layers, every node captures functional group context within a 3-bond radius (e.g., carboxylic acids, aromatic rings, or amide linkers).
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <div className="text-xs font-mono text-violet-500 mb-1.5">Step B · Global Readout</div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Permutation-Invariant Pooling
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Updated atom embeddings are combined using attention-weighted sum/mean pooling into a single 32-D graph embedding vector, ensuring identical output regardless of how atoms were ordered in the SMILES string.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <div className="text-xs font-mono text-emerald-500 mb-1.5">Step C · Multi-Task MLP</div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Joint Property Prediction
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Separate output heads decode the shared molecular embedding simultaneously into continuous regression properties (LogP, LogS) and probability scores (Toxicity Risk, Oral Bioavailability, Drug-Likeness).
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

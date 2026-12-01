import React, { useMemo, useState } from 'react';
import {
  Search,
  FlaskConical,
  GitCompareArrows,
  Eye,
  X,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AnalyzedMolecule } from '../types/molecule';
import { MoleculeCanvas } from '../components/MoleculeCanvas';

type SortOption = 'drugLikeness' | 'toxicity' | 'solubility' | 'aiScore';

export const CompoundExplorerPage: React.FC = () => {
  const {
    catalog,
    navigate,
    setActiveMolecule,
    addAnalyzedMolecule,
    addToComparison,
    markCompoundExplored,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [mwFilter, setMwFilter] = useState<'all' | 'small' | 'medium' | 'large'>('all');
  const [toxFilter, setToxFilter] = useState<'all' | 'Low' | 'Moderate' | 'High'>('all');
  const [dlFilter, setDlFilter] = useState<'all' | 'high' | 'moderate'>('all');
  const [solFilter, setSolFilter] = useState<'all' | 'High' | 'Moderate' | 'Low'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('aiScore');
  const [detailMol, setDetailMol] = useState<AnalyzedMolecule | null>(null);

  const filteredCompounds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog
      .filter((m) => {
        if (
          q &&
          !m.name.toLowerCase().includes(q) &&
          !m.smiles.toLowerCase().includes(q) &&
          !m.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        const mw = m.descriptors.molecularWeight;
        if (mwFilter === 'small' && mw >= 200) return false;
        if (mwFilter === 'medium' && (mw < 200 || mw > 350)) return false;
        if (mwFilter === 'large' && mw <= 350) return false;

        if (toxFilter !== 'all' && m.predictions.toxicityRisk !== toxFilter) return false;
        if (dlFilter === 'high' && m.predictions.drugLikeness < 0.7) return false;
        if (dlFilter === 'moderate' && (m.predictions.drugLikeness < 0.5 || m.predictions.drugLikeness >= 0.7)) return false;
        if (solFilter !== 'all' && m.predictions.solubilityClass !== solFilter) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'drugLikeness') return b.predictions.drugLikeness - a.predictions.drugLikeness;
        if (sortBy === 'toxicity') return a.predictions.toxicityProbability - b.predictions.toxicityProbability;
        if (sortBy === 'solubility') return b.predictions.solubilityScore - a.predictions.solubilityScore;
        return b.predictions.aiScore - a.predictions.aiScore;
      });
  }, [catalog, searchQuery, mwFilter, toxFilter, dlFilter, solFilter, sortBy]);

  const handleAnalyzeCompound = (mol: AnalyzedMolecule) => {
    markCompoundExplored(mol.id);
    addAnalyzedMolecule({ ...mol, analyzedAt: new Date().toISOString() });
    navigate('analysis');
  };

  const handleViewDetails = (mol: AnalyzedMolecule) => {
    markCompoundExplored(mol.id);
    setDetailMol(mol);
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Compound Discovery Catalog
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Screen reference therapeutics and candidate scaffolds by physicochemical limits and simulated ADMET scores.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {filteredCompounds.length} of {catalog.length} compounds · DEMO OUTPUT
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, SMILES, or class..."
              className="w-full pl-9 pr-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
            />
          </div>

          <select
            aria-label="Filter by molecular weight"
            value={mwFilter}
            onChange={(e) => setMwFilter(e.target.value as typeof mwFilter)}
            className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">MW: All Ranges</option>
            <option value="small">MW &lt; 200 Da</option>
            <option value="medium">MW 200–350 Da</option>
            <option value="large">MW &gt; 350 Da</option>
          </select>

          <select
            aria-label="Filter by toxicity risk"
            value={toxFilter}
            onChange={(e) => setToxFilter(e.target.value as typeof toxFilter)}
            className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Toxicity: All Risks</option>
            <option value="Low">Low Risk</option>
            <option value="Moderate">Moderate Risk</option>
            <option value="High">High Risk</option>
          </select>

          <select
            aria-label="Filter by solubility"
            value={solFilter}
            onChange={(e) => setSolFilter(e.target.value as typeof solFilter)}
            className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Solubility: All</option>
            <option value="High">High Solubility</option>
            <option value="Moderate">Moderate Solubility</option>
            <option value="Low">Low Solubility</option>
          </select>

          <select
            aria-label="Sort compounds"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="aiScore">Sort: Highest AI Score</option>
            <option value="drugLikeness">Sort: Highest Drug-Likeness</option>
            <option value="toxicity">Sort: Lowest Toxicity</option>
            <option value="solubility">Sort: Best Solubility</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Drug-Likeness Filter:</span>
          {(['all', 'high', 'moderate'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setDlFilter(tier)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                dlFilter === tier
                  ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tier === 'all' ? 'All Scores' : tier === 'high' ? 'High (≥ 0.70)' : 'Moderate (0.50–0.69)'}
            </button>
          ))}
        </div>
      </section>

      {/* Compound Grid */}
      {filteredCompounds.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]/75 p-12 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No compounds match the active filter combination.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setMwFilter('all');
              setToxFilter('all');
              setDlFilter('all');
              setSolFilter('all');
            }}
            className="mt-3 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCompounds.map((mol) => {
            const ToxIcon =
              mol.predictions.toxicityRisk === 'Low'
                ? CheckCircle2
                : mol.predictions.toxicityRisk === 'Moderate'
                ? AlertTriangle
                : ShieldAlert;
            const toxColor =
              mol.predictions.toxicityRisk === 'Low'
                ? 'text-emerald-500'
                : mol.predictions.toxicityRisk === 'Moderate'
                ? 'text-amber-500'
                : 'text-rose-500';

            return (
              <article
                key={mol.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-4 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {mol.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {mol.category}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-mono text-slate-500">AI Score</div>
                      <div className="text-sm font-mono font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                        {mol.predictions.aiScore}
                      </div>
                    </div>
                  </div>

                  <MoleculeCanvas graph={mol.graph} name={mol.name} compact />

                  <div className="mt-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {mol.smiles}
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">MW</span>
                      <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {mol.descriptors.molecularWeight} Da
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">LogP</span>
                      <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {mol.predictions.logP}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Solubility</span>
                      <span className="font-medium text-sky-600 dark:text-sky-400">
                        {mol.predictions.solubilityClass}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Drug-Like</span>
                      <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {mol.predictions.drugLikeness.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2.5 text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Toxicity Risk</span>
                    <span className={`inline-flex items-center gap-1 font-medium ${toxColor}`}>
                      <ToxIcon className="w-3.5 h-3.5" />
                      <span>{mol.predictions.toxicityRisk}</span>
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleViewDetails(mol)}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnalyzeCompound(mol)}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-600 dark:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>Analyze</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      markCompoundExplored(mol.id);
                      addToComparison(mol);
                    }}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium bg-violet-500/15 hover:bg-violet-500/25 text-violet-600 dark:text-violet-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    <span>Compare</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Details Modal */}
      {detailMol && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setDetailMol(null)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {detailMol.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {detailMol.category} · {detailMol.descriptors.formula} · {detailMol.descriptors.molecularWeight} g/mol
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailMol(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <MoleculeCanvas graph={detailMol.graph} name={detailMol.name} formula={detailMol.descriptors.formula} />
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {detailMol.description}
              </p>
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900 font-mono text-xs text-slate-700 dark:text-slate-300 break-all">
                SMILES: {detailMol.smiles}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500">LogP</div>
                  <div className="font-mono font-semibold text-sm mt-0.5">{detailMol.predictions.logP}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500">LogS</div>
                  <div className="font-mono font-semibold text-sm mt-0.5">{detailMol.predictions.solubilityLogS}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500">Drug-Likeness</div>
                  <div className="font-mono font-semibold text-sm mt-0.5">{detailMol.predictions.drugLikeness.toFixed(2)}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500">Bioavailability</div>
                  <div className="font-mono font-semibold text-sm mt-0.5">{Math.round(detailMol.predictions.bioavailability * 100)}%</div>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveMolecule(detailMol);
                    setDetailMol(null);
                    navigate('prediction');
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  Open Property Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAnalyzeCompound(detailMol);
                    setDetailMol(null);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 cursor-pointer"
                >
                  Run Full Pipeline Analysis
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

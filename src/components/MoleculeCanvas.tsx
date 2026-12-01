import React, { useMemo, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  RefreshCw,
  Tag,
  Hash,
  Palette,
  AlertCircle,
} from 'lucide-react';
import { AtomNode, MolecularGraph } from '../types/molecule';

interface MoleculeCanvasProps {
  graph: MolecularGraph;
  name?: string;
  formula?: string;
  compact?: boolean;
  initialShowIndices?: boolean;
  showHydrogens?: boolean;
  highlightedAtomIndex?: number | null;
  onSelectAtom?: (atom: AtomNode | null) => void;
}

const ATOM_COLORS: Record<string, { dark: string; light: string }> = {
  C: { dark: '#CBD5E1', light: '#334155' },
  H: { dark: '#94A3B8', light: '#64748B' },
  O: { dark: '#FB7185', light: '#E11D48' },
  N: { dark: '#38BDF8', light: '#0284C7' },
  S: { dark: '#FBBF24', light: '#D97706' },
  P: { dark: '#A78BFA', light: '#7C3AED' },
  F: { dark: '#34D399', light: '#059669' },
  Cl: { dark: '#34D399', light: '#059669' },
  Br: { dark: '#F97316', light: '#EA580C' },
  I: { dark: '#C084FC', light: '#9333EA' },
};

export const MoleculeCanvas: React.FC<MoleculeCanvasProps> = ({
  graph,
  name,
  formula,
  compact = false,
  initialShowIndices = false,
  showHydrogens = true,
  highlightedAtomIndex = null,
  onSelectAtom,
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showAllCarbons, setShowAllCarbons] = useState(false);
  const [showIndices, setShowIndices] = useState(initialShowIndices);
  const [colorByElement, setColorByElement] = useState(true);
  const [hoveredAtom, setHoveredAtom] = useState<AtomNode | null>(null);

  const viewWidth = compact ? 260 : 560;
  const viewHeight = compact ? 160 : 340;

  const projected = useMemo(() => {
    if (!graph.nodes.length) return { nodes: [], edges: [] };
    const { minX, maxX, minY, maxY } = graph.bounds;
    const spanX = Math.max(maxX - minX, 1.5);
    const spanY = Math.max(maxY - minY, 1.5);
    const pad = compact ? 28 : 54;
    const scale = Math.min((viewWidth - pad * 2) / spanX, (viewHeight - pad * 2) / spanY);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    const nodes = graph.nodes.map((n) => ({
      ...n,
      sx: viewWidth / 2 + (n.x - cx) * scale,
      sy: viewHeight / 2 + (n.y - cy) * scale,
    }));

    return { nodes, edges: graph.edges };
  }, [graph, viewWidth, viewHeight, compact]);

  if (!graph.nodes.length) {
    return (
      <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 text-center p-6">
        <AlertCircle className="w-6 h-6 text-slate-400 mb-2" />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          2D Structure Unavailable
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Enter a valid SMILES notation to render the molecular graph topology.
        </p>
      </div>
    );
  }

  const resetView = () => {
    setZoom(1);
    setRotation(0);
  };

  return (
    <div className="relative flex flex-col rounded-xl border border-slate-200 dark:border-slate-800/90 bg-slate-50 dark:bg-[#0B1120] overflow-hidden">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
              {name || '2D Molecular Structure'}
            </span>
            {formula && (
              <>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">
                  {formula}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => r - 15)}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              title="Rotate counter-clockwise"
              aria-label="Rotate counter-clockwise"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => r + 15)}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              title="Rotate clockwise"
              aria-label="Rotate clockwise"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowAllCarbons((v) => !v)}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
                showAllCarbons
                  ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
              title="Toggle carbon atom labels"
            >
              <Tag className="w-3 h-3" />
              <span>C-Labels</span>
            </button>
            <button
              type="button"
              onClick={() => setShowIndices((v) => !v)}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
                showIndices
                  ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
              title="Toggle graph node indices"
            >
              <Hash className="w-3 h-3" />
              <span>Indices</span>
            </button>
            <button
              type="button"
              onClick={() => setColorByElement((v) => !v)}
              className={`p-1.5 rounded-md transition-colors ${
                colorByElement
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
              title="Toggle CPK element coloring"
              aria-label="Toggle element coloring"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              title="Reset zoom and rotation"
              aria-label="Reset view"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Subtle coordinate grid backdrop */}
      <div
        className={`relative flex items-center justify-center ${
          compact ? 'h-40' : 'h-[340px]'
        } bg-[radial-gradient(rgba(148,163,184,0.14)_1px,transparent_1px)] [background-size:18px_18px]`}
      >
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          className="w-full h-full select-none"
          role="img"
          aria-label={`2D chemical structure of ${name || 'molecule'}`}
        >
          <g
            transform={`translate(${viewWidth / 2}, ${viewHeight / 2}) scale(${zoom}) rotate(${rotation}) translate(${-viewWidth / 2}, ${-viewHeight / 2})`}
            style={{ transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            {/* Bonds */}
            {projected.edges.map((edge) => {
              const a = projected.nodes[edge.source];
              const b = projected.nodes[edge.target];
              if (!a || !b) return null;

              const dx = b.sx - a.sx;
              const dy = b.sy - a.sy;
              const len = Math.hypot(dx, dy) || 1;
              const nx = -dy / len;
              const ny = dx / len;
              const offset = compact ? 2.4 : 3.2;

              const strokeColor = edge.isAromatic ? '#38BDF8' : '#64748B';
              const strokeW = compact ? 1.5 : 2.1;

              if (edge.order === 2) {
                return (
                  <g key={`bond-${edge.index}`}>
                    <line
                      x1={a.sx + nx * (offset * 0.65)}
                      y1={a.sy + ny * (offset * 0.65)}
                      x2={b.sx + nx * (offset * 0.65)}
                      y2={b.sy + ny * (offset * 0.65)}
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      strokeLinecap="round"
                    />
                    <line
                      x1={a.sx - nx * (offset * 0.65)}
                      y1={a.sy - ny * (offset * 0.65)}
                      x2={b.sx - nx * (offset * 0.65)}
                      y2={b.sy - ny * (offset * 0.65)}
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      strokeDasharray={edge.isAromatic ? '3 2.5' : undefined}
                      strokeLinecap="round"
                    />
                  </g>
                );
              }

              if (edge.order === 3) {
                return (
                  <g key={`bond-${edge.index}`}>
                    <line
                      x1={a.sx}
                      y1={a.sy}
                      x2={b.sx}
                      y2={b.sy}
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      strokeLinecap="round"
                    />
                    <line
                      x1={a.sx + nx * offset * 1.15}
                      y1={a.sy + ny * offset * 1.15}
                      x2={b.sx + nx * offset * 1.15}
                      y2={b.sy + ny * offset * 1.15}
                      stroke={strokeColor}
                      strokeWidth={strokeW * 0.85}
                      strokeLinecap="round"
                    />
                    <line
                      x1={a.sx - nx * offset * 1.15}
                      y1={a.sy - ny * offset * 1.15}
                      x2={b.sx - nx * offset * 1.15}
                      y2={b.sy - ny * offset * 1.15}
                      stroke={strokeColor}
                      strokeWidth={strokeW * 0.85}
                      strokeLinecap="round"
                    />
                  </g>
                );
              }

              return (
                <line
                  key={`bond-${edge.index}`}
                  x1={a.sx}
                  y1={a.sy}
                  x2={b.sx}
                  y2={b.sy}
                  stroke={edge.isAromatic ? '#38BDF8' : '#94A3B8'}
                  strokeOpacity={edge.isAromatic ? 0.85 : 0.72}
                  strokeWidth={strokeW}
                  strokeDasharray={edge.isAromatic ? '4 2.5' : undefined}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Atoms */}
            {projected.nodes.map((atom) => {
              const isHetero = atom.symbol !== 'C';
              const showLabel = isHetero || showAllCarbons || showIndices;
              const palette = ATOM_COLORS[atom.symbol] || ATOM_COLORS.C;
              const fillColor = colorByElement ? palette.dark : '#E2E8F0';
              const isHighlighted =
                hoveredAtom?.index === atom.index || highlightedAtomIndex === atom.index;

              let labelText = atom.symbol;
              if (showHydrogens && isHetero && atom.implicitHydrogens > 0) {
                labelText += atom.implicitHydrogens === 1 ? 'H' : `H${atom.implicitHydrogens}`;
              }

              return (
                <g
                  key={`atom-${atom.index}`}
                  transform={`translate(${atom.sx}, ${atom.sy})`}
                  className={compact ? '' : 'cursor-pointer'}
                  onMouseEnter={() => {
                    if (!compact) setHoveredAtom(atom);
                  }}
                  onMouseLeave={() => {
                    if (!compact) setHoveredAtom(null);
                  }}
                  onClick={() => {
                    if (!compact && onSelectAtom) onSelectAtom(atom);
                  }}
                >
                  {isHighlighted && (
                    <circle
                      r={compact ? 8 : 15}
                      fill="rgba(34, 211, 238, 0.16)"
                      stroke="#22D3EE"
                      strokeWidth="1.5"
                    />
                  )}
                  {(showLabel || isHighlighted) && (
                    <circle
                      r={compact ? 6.5 : 10.5}
                      className="fill-slate-50 dark:fill-[#0B1120]"
                    />
                  )}
                  {!showLabel && (
                    <circle
                      r={compact ? 2 : 3}
                      fill={atom.isAromatic ? '#38BDF8' : '#94A3B8'}
                      opacity={0.75}
                    />
                  )}
                  {(isHetero || showAllCarbons) && (
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={compact ? 9.5 : 12.5}
                      fontWeight={600}
                      fontFamily="var(--font-mono)"
                      fill={colorByElement ? fillColor : '#E2E8F0'}
                      transform={`rotate(${-rotation})`}
                    >
                      {labelText}
                    </text>
                  )}
                  {showIndices && !compact && (
                    <text
                      x={isHetero || showAllCarbons ? 9 : 0}
                      y={isHetero || showAllCarbons ? -9 : 0}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={9}
                      fontFamily="var(--font-mono)"
                      fill="#A78BFA"
                      transform={`rotate(${-rotation})`}
                    >
                      {atom.index}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Atom Hover HUD */}
        {!compact && hoveredAtom && (
          <div className="absolute bottom-3 left-3 px-3 py-2 rounded-lg bg-slate-900/95 border border-slate-700/90 text-xs font-mono text-slate-200 pointer-events-none">
            <div className="flex items-center gap-2">
              <span className="text-cyan-400 font-semibold">
                Atom #{hoveredAtom.index} ({hoveredAtom.symbol})
              </span>
              <span className="text-slate-500">·</span>
              <span>deg {hoveredAtom.degree}</span>
              <span className="text-slate-500">·</span>
              <span>{hoveredAtom.hybridization}</span>
              {hoveredAtom.isAromatic && (
                <>
                  <span className="text-slate-500">·</span>
                  <span className="text-sky-400">aromatic</span>
                </>
              )}
            </div>
          </div>
        )}

        {!compact && (
          <div className="absolute bottom-3 right-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums pointer-events-none">
            {Math.round(zoom * 100)}% · {rotation}°
          </div>
        )}
      </div>
    </div>
  );
};

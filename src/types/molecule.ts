export type NavPage =
  | 'dashboard'
  | 'analysis'
  | 'prediction'
  | 'representation'
  | 'explorer'
  | 'comparison'
  | 'history'
  | 'reports'
  | 'model-info'
  | 'settings';

export type RiskLevel = 'Low' | 'Moderate' | 'High';
export type SolubilityClass = 'High' | 'Moderate' | 'Low';
export type ExecutionMode = 'demo' | 'api';

export interface AtomNode {
  index: number;
  symbol: string;
  atomicNumber: number;
  x: number;
  y: number;
  formalCharge: number;
  degree: number;
  implicitHydrogens: number;
  isAromatic: boolean;
  isInRing: boolean;
  hybridization: 'sp' | 'sp2' | 'sp3' | 'other';
  /** 8-dim numerical feature vector used by the GNN input layer */
  featureVector: number[];
}

export interface BondEdge {
  index: number;
  source: number;
  target: number;
  order: 1 | 2 | 3;
  isAromatic: boolean;
  isInRing: boolean;
  isConjugated: boolean;
  /** 5-dim numerical feature vector [single, double, triple, aromatic, inRing] */
  featureVector: number[];
}

export interface MolecularGraph {
  nodes: AtomNode[];
  edges: BondEdge[];
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

export interface CalculatedDescriptors {
  formula: string;
  molecularWeight: number;
  exactMass: number;
  heavyAtomCount: number;
  totalAtomCount: number;
  bondCount: number;
  ringCount: number;
  aromaticRingCount: number;
  hbd: number;
  hba: number;
  rotatableBonds: number;
  tpsa: number;
  complexityScore: number;
  lipinskiViolations: number;
  lipinskiPass: boolean;
  lipinskiRules: {
    label: string;
    criterion: string;
    actual: string;
    passed: boolean;
  }[];
}

export interface SimulatedPredictions {
  logP: number;
  solubilityLogS: number;
  solubilityClass: SolubilityClass;
  solubilityScore: number; // 0-100 normalized
  toxicityRisk: RiskLevel;
  toxicityProbability: number; // 0-1
  drugLikeness: number; // 0-1
  bioavailability: number; // 0-1
  aiScore: number; // 0-100
  confidence: number; // 0-1
  modelMode: 'DEMO_SIMULATED' | 'REMOTE_API';
}

export interface MolecularRepresentationData {
  canonicalSmiles: string;
  smilesTokens: { token: string; type: 'atom' | 'aromatic' | 'bond' | 'branch' | 'ring' | 'other' }[];
  morganFingerprintBits: number[]; // 128 bits
  activeBitCount: number;
  latentEmbedding: number[]; // 32 dims
  embedding2D: { x: number; y: number };
}

export interface AnalyzedMolecule {
  id: string;
  name: string;
  smiles: string;
  category: string;
  description: string;
  graph: MolecularGraph;
  descriptors: CalculatedDescriptors;
  predictions: SimulatedPredictions;
  representation: MolecularRepresentationData;
  analyzedAt: string;
  status: 'Completed' | 'Validated' | 'Demo Output';
  isCustom?: boolean;
}

export interface SampleCompoundPreset {
  id: string;
  name: string;
  smiles: string;
  category: string;
  description: string;
  isCoreSample?: boolean;
}

export interface PipelineStageInfo {
  id: number;
  key: string;
  title: string;
  shortDesc: string;
  detail: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  durationMs?: number;
}

export interface AppSettings {
  executionMode: ExecutionMode;
  backendUrl: string;
  showAtomIndices: boolean;
  showImplicitHydrogens: boolean;
  animatePipeline: boolean;
  theme: 'dark' | 'light';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

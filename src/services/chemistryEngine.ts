import {
  Molecule,
  MoleculeProperties,
  DruglikenessPredictor,
  ToxicityPredictor,
} from 'openchemlib';
import {
  AnalyzedMolecule,
  AtomNode,
  BondEdge,
  CalculatedDescriptors,
  MolecularGraph,
  MolecularRepresentationData,
  RiskLevel,
  SimulatedPredictions,
  SolubilityClass,
} from '../types/molecule';

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function tokenizeSmiles(smiles: string): MolecularRepresentationData['smilesTokens'] {
  const tokens: MolecularRepresentationData['smilesTokens'] = [];
  let i = 0;
  while (i < smiles.length) {
    const ch = smiles[i];
    if (ch === '[' || ch === ']') {
      tokens.push({ token: ch, type: 'other' });
      i++;
    } else if (i + 1 < smiles.length && ['Cl', 'Br', 'Si', 'Na', 'Li'].includes(smiles.slice(i, i + 2))) {
      tokens.push({ token: smiles.slice(i, i + 2), type: 'atom' });
      i += 2;
    } else if (['c', 'n', 'o', 's', 'p'].includes(ch)) {
      tokens.push({ token: ch, type: 'aromatic' });
      i++;
    } else if (['C', 'N', 'O', 'S', 'P', 'F', 'I', 'B', 'H'].includes(ch)) {
      tokens.push({ token: ch, type: 'atom' });
      i++;
    } else if (['=', '#', '-', '/', '\\', ':'].includes(ch)) {
      tokens.push({ token: ch, type: 'bond' });
      i++;
    } else if (['(', ')'].includes(ch)) {
      tokens.push({ token: ch, type: 'branch' });
      i++;
    } else if (/[0-9%]/.test(ch)) {
      tokens.push({ token: ch, type: 'ring' });
      i++;
    } else {
      tokens.push({ token: ch, type: 'other' });
      i++;
    }
  }
  return tokens;
}

function inferHybridization(
  atomicNo: number,
  isAromatic: boolean,
  maxBondOrder: number
): AtomNode['hybridization'] {
  if (isAromatic) return 'sp2';
  if (maxBondOrder === 3) return 'sp';
  if (maxBondOrder === 2) return 'sp2';
  if (atomicNo === 6 || atomicNo === 7 || atomicNo === 8 || atomicNo === 16) return 'sp3';
  return 'other';
}

export function validateSmilesInput(smiles: string): { valid: boolean; error?: string } {
  const trimmed = smiles.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a valid SMILES notation or select a sample compound.' };
  }
  if (trimmed.length > 500) {
    return { valid: false, error: 'SMILES string exceeds the 500-character prototype limit.' };
  }
  try {
    const mol = Molecule.fromSmiles(trimmed);
    const atomCount = mol.getAllAtoms();
    if (atomCount === 0) {
      return { valid: false, error: 'No valid atoms detected in SMILES string.' };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      error: 'Invalid SMILES syntax. Check ring closures, brackets, and valence (e.g. CC(=O)O or c1ccccc1).',
    };
  }
}

export function analyzeSmilesLocally(params: {
  name: string;
  smiles: string;
  category?: string;
  description?: string;
  isCustom?: boolean;
  id?: string;
}): AnalyzedMolecule {
  const cleanSmiles = params.smiles.trim();
  const mol = Molecule.fromSmiles(cleanSmiles);
  mol.inventCoordinates();

  const heavyAtomCount = mol.getAllAtoms();
  const bondCount = mol.getAllBonds();
  const mf = mol.getMolecularFormula();
  const props = new MoleculeProperties(mol);
  const ringSet = mol.getRingSet();
  const ringCount = ringSet.getSize();

  let aromaticRingCount = 0;
  for (let r = 0; r < ringCount; r++) {
    if (ringSet.isAromatic(r)) aromaticRingCount++;
  }

  // Extract bond edges first so we know max bond order per atom
  const maxOrderByAtom = new Array<number>(heavyAtomCount).fill(1);
  const edges: BondEdge[] = [];
  for (let b = 0; b < bondCount; b++) {
    const source = mol.getBondAtom(0, b);
    const target = mol.getBondAtom(1, b);
    const rawOrder = mol.getBondOrder(b);
    const order = (rawOrder === 2 ? 2 : rawOrder === 3 ? 3 : 1) as 1 | 2 | 3;
    const isAromatic = mol.isAromaticBond(b);
    const isInRing = mol.isRingBond(b);
    const isConjugated = isAromatic || order === 2;

    if (order > maxOrderByAtom[source]) maxOrderByAtom[source] = order;
    if (order > maxOrderByAtom[target]) maxOrderByAtom[target] = order;

    edges.push({
      index: b,
      source,
      target,
      order,
      isAromatic,
      isInRing,
      isConjugated,
      featureVector: [
        order === 1 && !isAromatic ? 1 : 0,
        order === 2 && !isAromatic ? 1 : 0,
        order === 3 ? 1 : 0,
        isAromatic ? 1 : 0,
        isInRing ? 1 : 0,
      ],
    });
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const nodes: AtomNode[] = [];
  for (let i = 0; i < heavyAtomCount; i++) {
    const x = mol.getAtomX(i);
    const y = mol.getAtomY(i);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);

    const atomicNumber = mol.getAtomicNo(i);
    const symbol = mol.getAtomLabel(i) || 'C';
    const formalCharge = mol.getAtomCharge(i);
    const degree = mol.getConnAtoms(i);
    const implicitHydrogens = mol.getImplicitHydrogens(i);
    const isAromatic = mol.isAromaticAtom(i);
    const isInRing = mol.isRingAtom(i);
    const hybridization = inferHybridization(atomicNumber, isAromatic, maxOrderByAtom[i]);

    // 8-dim normalized atom feature vector:
    // [normAtomicNo, normDegree, normImplicitH, formalCharge, isAromatic, isInRing, isSp2, isHeteroatom]
    const featureVector = [
      Number((atomicNumber / 53).toFixed(3)),
      Number((degree / 4).toFixed(3)),
      Number((implicitHydrogens / 4).toFixed(3)),
      formalCharge,
      isAromatic ? 1 : 0,
      isInRing ? 1 : 0,
      hybridization === 'sp2' ? 1 : 0,
      atomicNumber !== 6 ? 1 : 0,
    ];

    nodes.push({
      index: i,
      symbol,
      atomicNumber,
      x,
      y,
      formalCharge,
      degree,
      implicitHydrogens,
      isAromatic,
      isInRing,
      hybridization,
      featureVector,
    });
  }

  // Handle single-atom molecule bounds gracefully
  if (minX === maxX) {
    minX -= 1;
    maxX += 1;
  }
  if (minY === maxY) {
    minY -= 1;
    maxY += 1;
  }

  const graph: MolecularGraph = {
    nodes,
    edges,
    bounds: { minX, maxX, minY, maxY },
  };

  const totalHydrogens = mol.getNumberOfHydrogens();
  const totalAtomCount = heavyAtomCount + totalHydrogens;
  const mw = Number((mf.relativeWeight || 0).toFixed(2));
  const exactMass = Number((mf.absoluteWeight || mw).toFixed(4));
  const hbd = props.donorCount;
  const hba = props.acceptorCount;
  const rotatableBonds = props.rotatableBondCount;
  const tpsa = Number((props.polarSurfaceArea || 0).toFixed(1));

  // Simulated cLogP & Lipinski uses topology + OCL MoleculeProperties
  const oclLogP = Number.isFinite(props.logP) ? props.logP : 1.2;

  const lipinskiRules = [
    {
      label: 'Molecular Weight',
      criterion: '≤ 500 Da',
      actual: `${mw.toFixed(2)} Da`,
      passed: mw <= 500,
    },
    {
      label: 'Lipophilicity (LogP)',
      criterion: '≤ 5.0',
      actual: oclLogP.toFixed(2),
      passed: oclLogP <= 5.0,
    },
    {
      label: 'H-Bond Donors',
      criterion: '≤ 5',
      actual: String(hbd),
      passed: hbd <= 5,
    },
    {
      label: 'H-Bond Acceptors',
      criterion: '≤ 10',
      actual: String(hba),
      passed: hba <= 10,
    },
  ];
  const lipinskiViolations = lipinskiRules.filter((r) => !r.passed).length;

  const complexityScore = Number(
    clamp(
      (heavyAtomCount * 1.4 + ringCount * 6.5 + bondCount * 0.9 + (tpsa / 20)) / 1.15,
      5,
      99
    ).toFixed(1)
  );

  const descriptors: CalculatedDescriptors = {
    formula: mf.formula || 'Unknown',
    molecularWeight: mw,
    exactMass,
    heavyAtomCount,
    totalAtomCount,
    bondCount,
    ringCount,
    aromaticRingCount,
    hbd,
    hba,
    rotatableBonds,
    tpsa,
    complexityScore,
    lipinskiViolations,
    lipinskiPass: lipinskiViolations <= 1,
    lipinskiRules,
  };

  // --- Simulated GNN / Deep Learning Predictions (clearly marked DEMO_SIMULATED) ---
  const canonicalSmiles = mol.toSmiles() || cleanSmiles;
  const seed = hashString(canonicalSmiles);
  const rand = seededRandom(seed);

  // Use OCL predictors as domain-grounded priors + deterministic GNN simulation residual
  const gnnLogP = Number((oclLogP + (rand() - 0.5) * 0.18).toFixed(2));
  const rawLogS = Number.isFinite(props.logS) ? props.logS : -0.7 * gnnLogP - 0.01 * mw + 0.5;
  const solubilityLogS = Number((rawLogS + (rand() - 0.5) * 0.22).toFixed(2));
  const solubilityScore = Math.round(clamp(((solubilityLogS + 7) / 8) * 100, 8, 98));
  const solubilityClass: SolubilityClass =
    solubilityLogS >= -2 ? 'High' : solubilityLogS >= -4 ? 'Moderate' : 'Low';

  // Toxicity estimate via OCL ToxicityPredictor + structural alerts
  let rawRiskScore = 0.14;
  try {
    const toxPredictor = new ToxicityPredictor();
    const types = [
      ToxicityPredictor.TYPE_MUTAGENIC,
      ToxicityPredictor.TYPE_TUMORIGENIC,
      ToxicityPredictor.TYPE_IRRITANT,
      ToxicityPredictor.TYPE_REPRODUCTIVE_EFFECTIVE,
    ];
    for (const t of types) {
      const risk = toxPredictor.assessRisk(mol, t);
      if (risk === ToxicityPredictor.RISK_HIGH) rawRiskScore += 0.22;
      else if (risk === ToxicityPredictor.RISK_LOW) rawRiskScore += 0.09;
    }
  } catch {
    rawRiskScore = 0.18 + rand() * 0.25;
  }
  const toxicityProbability = Number(clamp(rawRiskScore + (rand() - 0.5) * 0.08, 0.05, 0.94).toFixed(2));
  const toxicityRisk: RiskLevel =
    toxicityProbability < 0.28 ? 'Low' : toxicityProbability < 0.56 ? 'Moderate' : 'High';

  // Drug-likeness normalized to [0, 1]
  let oclDrugLikeness = 0;
  try {
    const dl = new DruglikenessPredictor();
    oclDrugLikeness = dl.assessDruglikeness(mol);
  } catch {
    oclDrugLikeness = 0;
  }
  const qedPrior =
    (lipinskiViolations === 0 ? 0.55 : 0.3) +
    (mw >= 140 && mw <= 460 ? 0.2 : 0.05) +
    (tpsa >= 20 && tpsa <= 130 ? 0.15 : 0.04) +
    clamp(oclDrugLikeness / 20, -0.1, 0.15);
  const drugLikeness = Number(clamp(qedPrior + (rand() - 0.5) * 0.06, 0.15, 0.96).toFixed(2));

  const bioavailability = Number(
    clamp(
      (lipinskiViolations === 0 ? 0.68 : 0.35) +
        (rotatableBonds <= 7 ? 0.14 : -0.05) +
        (tpsa <= 140 ? 0.1 : -0.1) +
        (rand() - 0.5) * 0.08,
      0.18,
      0.95
    ).toFixed(2)
  );

  const aiScore = Number(
    clamp(
      (drugLikeness * 45 + bioavailability * 25 + (1 - toxicityProbability) * 20 + (solubilityScore / 100) * 10),
      20,
      97
    ).toFixed(1)
  );

  const confidence = Number(
    clamp(0.81 + (heavyAtomCount >= 6 && heavyAtomCount <= 40 ? 0.1 : 0.02) - lipinskiViolations * 0.03 + rand() * 0.06, 0.68, 0.96).toFixed(2)
  );

  const predictions: SimulatedPredictions = {
    logP: gnnLogP,
    solubilityLogS,
    solubilityClass,
    solubilityScore,
    toxicityRisk,
    toxicityProbability,
    drugLikeness,
    bioavailability,
    aiScore,
    confidence,
    modelMode: 'DEMO_SIMULATED',
  };

  // --- Fingerprint (128-bit) & Latent Embedding (32-D) ---
  const oclIndex = mol.getIndex() || [];
  const morganFingerprintBits = new Array<number>(128).fill(0);
  // Seed bits from OCL structural key + atom neighborhood hashes
  for (let k = 0; k < oclIndex.length; k++) {
    const word = oclIndex[k];
    for (let bit = 0; bit < 32; bit++) {
      if ((word & (1 << bit)) !== 0) {
        morganFingerprintBits[(k * 32 + bit) % 128] = 1;
      }
    }
  }
  nodes.forEach((n, idx) => {
    const h = hashString(`${n.symbol}-${n.degree}-${n.isAromatic}-${n.isInRing}-${idx % 3}`);
    morganFingerprintBits[h % 128] = 1;
    morganFingerprintBits[(h >> 7) % 128] = 1;
  });

  const activeBitCount = morganFingerprintBits.reduce((acc, b) => acc + b, 0);

  const latentEmbedding: number[] = [];
  for (let d = 0; d < 32; d++) {
    const base =
      d < 8
        ? (nodes[d % nodes.length]?.featureVector[d % 8] ?? 0.5) * 1.4 - 0.5
        : (rand() * 2 - 1) * 0.95;
    latentEmbedding.push(Number(clamp(base, -1, 1).toFixed(3)));
  }

  // Deterministic 2D t-SNE/UMAP-like projection driven by MW, LogP, TPSA & ring density
  const embedding2D = {
    x: Number(clamp((gnnLogP * 8.5 + aromaticRingCount * 5.2 - hbd * 3.1 + (rand() - 0.5) * 4), -48, 48).toFixed(2)),
    y: Number(clamp(((mw - 200) * 0.14 + tpsa * 0.22 - rotatableBonds * 1.5 + (rand() - 0.5) * 4), -48, 48).toFixed(2)),
  };

  const representation: MolecularRepresentationData = {
    canonicalSmiles,
    smilesTokens: tokenizeSmiles(canonicalSmiles),
    morganFingerprintBits,
    activeBitCount,
    latentEmbedding,
    embedding2D,
  };

  return {
    id: params.id || `mol-${seed.toString(16)}-${Date.now().toString(36)}`,
    name: params.name.trim() || `Compound ${canonicalSmiles.slice(0, 12)}`,
    smiles: cleanSmiles,
    category: params.category || (params.isCustom ? 'Custom Input Compound' : 'Research Compound'),
    description:
      params.description ||
      `Custom molecular input parsed into a ${heavyAtomCount}-node, ${bondCount}-edge topological graph for simulated deep learning property prediction.`,
    graph,
    descriptors,
    predictions,
    representation,
    analyzedAt: new Date().toISOString(),
    status: 'Demo Output',
    isCustom: params.isCustom,
  };
}

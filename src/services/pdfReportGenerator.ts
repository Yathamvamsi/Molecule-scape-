import { jsPDF } from 'jspdf';
import { AnalyzedMolecule } from '../types/molecule';

export function downloadMolecularReportPdf(molecule: AnalyzedMolecule): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = 18;

  const checkPageBreak = (needed: number) => {
    if (y + needed > 278) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner
  doc.setFillColor(11, 17, 32);
  doc.rect(0, 0, pageW, 34, 'F');
  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('MOLECULESCAPE AI STUDIO — SCIENTIFIC RESEARCH REPORT', margin, 12);

  doc.setTextColor(248, 250, 252);
  doc.setFontSize(13);
  doc.text(
    'Deep Learning-Based Molecular Representation & Compound Property Prediction',
    margin,
    20,
    { maxWidth: contentW }
  );

  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Generated: ${new Date().toLocaleString()}  |  Mode: DEMO / SIMULATED MODEL OUTPUT`,
    margin,
    29
  );

  y = 44;

  // Section 1: Molecule Information
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`1. Compound Overview: ${molecule.name}`, margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`Category: ${molecule.category}`, margin, y);
  y += 5;
  doc.text(`Formula: ${molecule.descriptors.formula}   |   Molecular Weight: ${molecule.descriptors.molecularWeight} g/mol`, margin, y);
  y += 5;
  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  const smilesLines = doc.splitTextToSize(`SMILES: ${molecule.smiles}`, contentW);
  doc.text(smilesLines, margin, y);
  y += smilesLines.length * 4.5 + 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const descLines = doc.splitTextToSize(molecule.description, contentW);
  doc.text(descLines, margin, y);
  y += descLines.length * 4.5 + 6;

  // Section 2: Vector 2D Structure Preview Box
  checkPageBreak(58);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. 2D Molecular Structure & Graph Topology', margin, y);
  y += 4;

  const boxX = margin;
  const boxY = y;
  const boxW = 82;
  const boxH = 48;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(boxX, boxY, boxW, boxH, 2, 2, 'FD');

  // Render molecule graph into PDF box
  const { nodes, edges, bounds } = molecule.graph;
  if (nodes.length > 0) {
    const spanX = Math.max(bounds.maxX - bounds.minX, 1.5);
    const spanY = Math.max(bounds.maxY - bounds.minY, 1.5);
    const scale = Math.min((boxW - 18) / spanX, (boxH - 14) / spanY);
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;

    doc.setDrawColor(71, 85, 105);
    doc.setLineWidth(0.45);
    edges.forEach((edge) => {
      const a = nodes[edge.source];
      const b = nodes[edge.target];
      if (!a || !b) return;
      const ax = boxX + boxW / 2 + (a.x - cx) * scale;
      const ay = boxY + boxH / 2 + (a.y - cy) * scale;
      const bx = boxX + boxW / 2 + (b.x - cx) * scale;
      const by = boxY + boxH / 2 + (b.y - cy) * scale;
      doc.line(ax, ay, bx, by);
      if (edge.order === 2) {
        doc.line(ax + 0.9, ay + 0.9, bx + 0.9, by + 0.9);
      }
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    nodes.forEach((n) => {
      if (n.symbol !== 'C') {
        const nx = boxX + boxW / 2 + (n.x - cx) * scale;
        const ny = boxY + boxH / 2 + (n.y - cy) * scale;
        doc.setFillColor(248, 250, 252);
        doc.circle(nx, ny, 2.2, 'F');
        if (n.symbol === 'O') doc.setTextColor(225, 29, 72);
        else if (n.symbol === 'N') doc.setTextColor(2, 132, 199);
        else doc.setTextColor(15, 23, 42);
        doc.text(n.symbol, nx - 1.3, ny + 1);
      }
    });
  }

  // Topology stats beside the structure box
  const infoX = boxX + boxW + 8;
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const topoLines = [
    `Heavy Atoms (Graph Nodes): ${molecule.descriptors.heavyAtomCount}`,
    `Total Atoms (incl. H): ${molecule.descriptors.totalAtomCount}`,
    `Chemical Bonds (Graph Edges): ${molecule.descriptors.bondCount}`,
    `Ring Systems: ${molecule.descriptors.ringCount} (${molecule.descriptors.aromaticRingCount} aromatic)`,
    `Morgan Fingerprint Active Bits: ${molecule.representation.activeBitCount} / 128`,
    `Latent Embedding Dimension: ${molecule.representation.latentEmbedding.length}-D vector`,
    `TPSA (Calculated): ${molecule.descriptors.tpsa} A^2`,
  ];
  topoLines.forEach((line, idx) => {
    doc.text(line, infoX, boxY + 6 + idx * 6);
  });

  y = boxY + boxH + 10;

  // Section 3: Calculated vs Simulated Property Predictions
  checkPageBreak(70);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. Molecular Descriptors & Simulated Deep Learning Predictions', margin, y);
  y += 6;

  const rows: [string, string, string, string][] = [
    ['Molecular Weight', `${molecule.descriptors.molecularWeight} g/mol`, 'Calculated Topology', molecule.descriptors.molecularWeight <= 500 ? 'Within Lipinski limit' : 'Exceeds 500 Da'],
    ['H-Bond Donors / Acceptors', `${molecule.descriptors.hbd} / ${molecule.descriptors.hba}`, 'Calculated Topology', molecule.descriptors.hbd <= 5 && molecule.descriptors.hba <= 10 ? 'Optimal H-bonding' : 'Elevated polarity'],
    ['Rotatable Bonds', `${molecule.descriptors.rotatableBonds}`, 'Calculated Topology', molecule.descriptors.rotatableBonds <= 7 ? 'Favorable rigidity' : 'High conformational flexibility'],
    ['Lipophilicity (LogP)', `${molecule.predictions.logP}`, 'DEMO Simulated Model', molecule.predictions.logP >= 0 && molecule.predictions.logP <= 3.5 ? 'Balanced membrane partitioning' : molecule.predictions.logP < 0 ? 'Hydrophilic' : 'High lipophilicity'],
    ['Aqueous Solubility (LogS)', `${molecule.predictions.solubilityLogS} (${molecule.predictions.solubilityClass})`, 'DEMO Simulated Model', `${molecule.predictions.solubilityScore}/100 solubility index`],
    ['Toxicity Risk', `${molecule.predictions.toxicityRisk} (${Math.round(molecule.predictions.toxicityProbability * 100)}%)`, 'DEMO Simulated Model', molecule.predictions.toxicityRisk === 'Low' ? 'No major structural alerts' : 'Requires experimental assay'],
    ['Drug-Likeness Score', `${molecule.predictions.drugLikeness.toFixed(2)} / 1.00`, 'DEMO Simulated Model', molecule.predictions.drugLikeness >= 0.65 ? 'High lead-like potential' : 'Moderate scaffold fit'],
    ['Oral Bioavailability', `${Math.round(molecule.predictions.bioavailability * 100)}%`, 'DEMO Simulated Model', `Confidence: ${Math.round(molecule.predictions.confidence * 100)}%`],
  ];

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentW, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Property', margin + 2, y + 4.8);
  doc.text('Value', margin + 52, y + 4.8);
  doc.text('Source', margin + 92, y + 4.8);
  doc.text('Interpretation', margin + 132, y + 4.8);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  rows.forEach((row, idx) => {
    checkPageBreak(8);
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentW, 7, 'F');
    }
    doc.setTextColor(15, 23, 42);
    doc.text(row[0], margin + 2, y + 4.8);
    doc.text(row[1], margin + 52, y + 4.8);
    doc.setTextColor(71, 85, 105);
    doc.text(row[2], margin + 92, y + 4.8);
    doc.text(row[3], margin + 132, y + 4.8);
    y += 7;
  });

  y += 8;

  // Section 4: Lipinski & Toxicity Assessment
  checkPageBreak(48);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('4. Drug-Likeness, Toxicity Assessment & Conclusion', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const lipinskiSummary = `Lipinski Rule of Five Evaluation: ${
    molecule.descriptors.lipinskiPass ? 'PASS' : 'REVIEW'
  } (${molecule.descriptors.lipinskiViolations} violation${
    molecule.descriptors.lipinskiViolations === 1 ? '' : 's'
  }).`;
  doc.text(lipinskiSummary, margin, y);
  y += 6;

  const conclusionText = `Based on the 8-stage MoleculeScape graph neural representation pipeline, ${molecule.name} (${molecule.descriptors.formula}) forms a ${molecule.descriptors.heavyAtomCount}-node molecular graph with ${molecule.descriptors.bondCount} covalent/aromatic edges and ${molecule.representation.activeBitCount} active 128-bit Morgan fingerprint bits. Simulated multi-task readout indicates ${molecule.predictions.solubilityClass.toLowerCase()} aqueous solubility (LogS ${molecule.predictions.solubilityLogS}), ${molecule.predictions.toxicityRisk.toLowerCase()} predicted toxicity risk, and a drug-likeness index of ${molecule.predictions.drugLikeness.toFixed(2)}.`;
  const conclusionLines = doc.splitTextToSize(conclusionText, contentW);
  doc.text(conclusionLines, margin, y);
  y += conclusionLines.length * 4.8 + 6;

  // Academic disclaimer
  checkPageBreak(18);
  doc.setDrawColor(245, 158, 11);
  doc.setFillColor(255, 251, 235);
  doc.roundedRect(margin, y, contentW, 14, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(180, 83, 9);
  doc.text('ACADEMIC DEMONSTRATION NOTICE', margin + 3, y + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    'Graph topology and physicochemical descriptors are computed deterministically; ML property predictions are simulated outputs for undergraduate demonstration.',
    margin + 3,
    y + 10.5
  );

  const safeFile = molecule.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`moleculescape-report-${safeFile}.pdf`);
}

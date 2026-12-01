import { AnalyzedMolecule, AppSettings } from '../types/molecule';
import { analyzeSmilesLocally, validateSmilesInput } from './chemistryEngine';

export interface BackendHealthResult {
  reachable: boolean;
  message: string;
  latencyMs?: number;
}

/**
 * Modular API client designed for seamless future integration with a Python
 * FastAPI + PyTorch Geometric + RDKit inference server.
 *
 * Expected backend endpoints when executionMode === 'api':
 *   GET  /api/v1/health
 *   POST /api/v1/analyze   { name, smiles } -> AnalyzedMolecule
 */
export const MoleculeScapeApiClient = {
  async checkHealth(backendUrl: string): Promise<BackendHealthResult> {
    const cleanUrl = backendUrl.replace(/\/+$/, '');
    const start = performance.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`${cleanUrl}/api/v1/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const latencyMs = Math.round(performance.now() - start);
      if (!res.ok) {
        return {
          reachable: false,
          latencyMs,
          message: `Server responded with HTTP ${res.status}. Falling back to local DEMO simulation is recommended.`,
        };
      }
      return {
        reachable: true,
        latencyMs,
        message: `Connected to FastAPI / PyTorch inference backend (${latencyMs} ms).`,
      };
    } catch {
      return {
        reachable: false,
        message: 'Could not reach external FastAPI server. Ensure CORS is enabled and the backend is running, or switch to Demo Mode.',
      };
    }
  },

  async analyzeMolecule(
    input: { name: string; smiles: string; category?: string; description?: string; isCustom?: boolean },
    settings: AppSettings
  ): Promise<{ molecule: AnalyzedMolecule; usedFallback: boolean; notice?: string }> {
    const validation = validateSmilesInput(input.smiles);
    if (!validation.valid) {
      throw new Error(validation.error || 'Invalid SMILES notation');
    }

    if (settings.executionMode === 'api' && settings.backendUrl.trim()) {
      const cleanUrl = settings.backendUrl.trim().replace(/\/+$/, '');
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        const res = await fetch(`${cleanUrl}/api/v1/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: input.name, smiles: input.smiles }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          const data = (await res.json()) as AnalyzedMolecule;
          return { molecule: data, usedFallback: false };
        }
      } catch {
        // Gracefully degrade to local client-side demo engine
      }
      const fallbackMol = analyzeSmilesLocally(input);
      return {
        molecule: fallbackMol,
        usedFallback: true,
        notice: 'Remote inference server unreachable — executed local OpenChemLib + DEMO simulation fallback.',
      };
    }

    const molecule = analyzeSmilesLocally(input);
    return { molecule, usedFallback: false };
  },
};

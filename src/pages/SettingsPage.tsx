import React, { useState } from 'react';
import {
  Server,
  RotateCcw,
  Sun,
  Moon,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoleculeScapeApiClient, BackendHealthResult } from '../services/apiClient';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoWorkspace, pushToast } = useApp();
  const [testing, setTesting] = useState(false);
  const [healthResult, setHealthResult] = useState<BackendHealthResult | null>(null);

  const handleTestConnection = async () => {
    setTesting(true);
    const result = await MoleculeScapeApiClient.checkHealth(settings.backendUrl);
    setHealthResult(result);
    setTesting(false);
    pushToast({
      title: result.reachable ? 'Backend Connected' : 'Backend Unreachable',
      description: result.message,
      variant: result.reachable ? 'success' : 'warning',
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Execution & Backend Integration */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Inference Engine &amp; Backend Integration
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Run with the built-in client-side DEMO simulation or connect a local Python FastAPI + PyTorch Geometric + RDKit server.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              updateSettings({ executionMode: 'demo' });
              pushToast({ title: 'Switched to DEMO Simulation Mode', variant: 'info' });
            }}
            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
              settings.executionMode === 'demo'
                ? 'border-cyan-500 bg-cyan-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/60'
            }`}
          >
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Demo Simulation Mode
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              In-browser OpenChemLib topology parser + deterministic simulated GNN property outputs.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              updateSettings({ executionMode: 'api' });
              pushToast({ title: 'Switched to FastAPI Backend Mode', variant: 'info' });
            }}
            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
              settings.executionMode === 'api'
                ? 'border-cyan-500 bg-cyan-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/60'
            }`}
          >
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Python FastAPI / PyTorch API
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Dispatches POST /api/v1/analyze requests to your trained model server with automatic local fallback.
            </p>
          </button>
        </div>

        <div className="space-y-2 pt-2">
          <label htmlFor="backend-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            FastAPI Inference Base URL
          </label>
          <div className="flex flex-wrap gap-2.5">
            <input
              id="backend-url"
              type="url"
              value={settings.backendUrl}
              onChange={(e) => updateSettings({ backendUrl: e.target.value })}
              placeholder="http://localhost:8000"
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg text-xs font-mono bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 cursor-pointer disabled:opacity-50"
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Server className="w-3.5 h-3.5" />}
              <span>Test Health Endpoint</span>
            </button>
          </div>

          {healthResult && (
            <div
              className={`flex items-start gap-2 p-3 rounded-lg text-xs mt-2 ${
                healthResult.reachable
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/30'
              }`}
            >
              {healthResult.reachable ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{healthResult.message}</span>
            </div>
          )}
        </div>
      </section>

      {/* Visualization & Theme Preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 sm:p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Visualization &amp; Interface Preferences
        </h3>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Interface Theme
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Dark laboratory theme is active by default; switch to high-contrast light lab mode if needed for projector presentations.
              </div>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-slate-800 text-cyan-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
            </div>
          </div>

          {[
            {
              key: 'showAtomIndices' as const,
              title: 'Show Graph Node Indices on 2D Structures',
              desc: 'Displays atom node numbers (0, 1, 2...) next to vertices by default.',
            },
            {
              key: 'showImplicitHydrogens' as const,
              title: 'Show Implicit Hydrogens on Heteroatoms',
              desc: 'Renders OH, NH, and NH₂ labels on oxygen and nitrogen atoms.',
            },
            {
              key: 'animatePipeline' as const,
              title: 'Animate 8-Stage Deep Learning Pipeline',
              desc: 'Step through each processing stage sequentially when clicking Analyze Molecule.',
            },
          ].map((toggle) => {
            const active = settings[toggle.key];
            return (
              <div key={toggle.key} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {toggle.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{toggle.desc}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => updateSettings({ [toggle.key]: !active })}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    active ? 'bg-cyan-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      active ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workspace Data Reset */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/75 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Reset Academic Demo Workspace
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Restores the initial sample prediction history, default comparison slots, and dark theme settings.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoWorkspace}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restore Defaults</span>
        </button>
      </section>
    </div>
  );
};

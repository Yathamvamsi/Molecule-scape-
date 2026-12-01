import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  AnalyzedMolecule,
  AppSettings,
  NavPage,
  ToastMessage,
} from '../types/molecule';
import { SAMPLE_COMPOUNDS } from '../data/sampleCompounds';
import { analyzeSmilesLocally } from '../services/chemistryEngine';

const HISTORY_STORAGE_KEY = 'moleculescape_history_v1';
const SETTINGS_STORAGE_KEY = 'moleculescape_settings_v1';
const COMPARISON_STORAGE_KEY = 'moleculescape_comparison_v1';

const DEFAULT_SETTINGS: AppSettings = {
  executionMode: 'demo',
  backendUrl: 'http://localhost:8000',
  showAtomIndices: false,
  showImplicitHydrogens: true,
  animatePipeline: true,
  theme: 'dark',
};

function buildInitialCatalog(): AnalyzedMolecule[] {
  return SAMPLE_COMPOUNDS.map((c, index) => {
    const mol = analyzeSmilesLocally({
      id: c.id,
      name: c.name,
      smiles: c.smiles,
      category: c.category,
      description: c.description,
      isCustom: false,
    });
    // Stagger timestamps over recent days for realistic initial timeline
    const date = new Date(Date.now() - (index + 1) * 14 * 3600 * 1000);
    return {
      ...mol,
      analyzedAt: date.toISOString(),
    };
  });
}

interface AppContextValue {
  activePage: NavPage;
  navigate: (page: NavPage) => void;
  catalog: AnalyzedMolecule[];
  history: AnalyzedMolecule[];
  activeMolecule: AnalyzedMolecule;
  setActiveMolecule: (mol: AnalyzedMolecule) => void;
  addAnalyzedMolecule: (mol: AnalyzedMolecule) => void;
  deleteHistoryEntry: (id: string) => void;
  clearHistory: () => void;
  resetDemoWorkspace: () => void;
  comparisonIds: string[];
  addToComparison: (mol: AnalyzedMolecule) => void;
  removeFromComparison: (id: string) => void;
  setComparisonSlot: (slotIndex: number, id: string) => void;
  exploredCount: number;
  markCompoundExplored: (id: string) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const catalog = useMemo(() => buildInitialCatalog(), []);

  const [activePage, setActivePage] = useState<NavPage>('dashboard');

  const [history, setHistory] = useState<AnalyzedMolecule[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AnalyzedMolecule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return catalog.slice(0, 6);
  });

  const [activeMolecule, setActiveMoleculeState] = useState<AnalyzedMolecule>(() => {
    return history[0] || catalog[0];
  });

  const [comparisonIds, setComparisonIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(COMPARISON_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed) && parsed.length >= 2) {
          return parsed.slice(0, 3);
        }
      }
    } catch {
      // ignore
    }
    return ['aspirin', 'caffeine', 'ibuprofen'];
  });

  const [exploredSet, setExploredSet] = useState<Set<string>>(() => new Set(catalog.slice(0, 8).map((m) => m.id)));

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...(JSON.parse(saved) as Partial<AppSettings>) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_SETTINGS;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPARISON_STORAGE_KEY, JSON.stringify(comparisonIds));
    } catch {
      // ignore
    }
  }, [comparisonIds]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const navigate = useCallback((page: NavPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setActiveMolecule = useCallback((mol: AnalyzedMolecule) => {
    setActiveMoleculeState(mol);
  }, []);

  const addAnalyzedMolecule = useCallback((mol: AnalyzedMolecule) => {
    setActiveMoleculeState(mol);
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== mol.id);
      return [mol, ...filtered].slice(0, 50);
    });
  }, []);

  const deleteHistoryEntry = useCallback(
    (id: string) => {
      setHistory((prev) => prev.filter((item) => item.id !== id));
      pushToast({
        title: 'History entry removed',
        description: 'The selected prediction record has been deleted.',
        variant: 'info',
      });
    },
    [pushToast]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    pushToast({
      title: 'Prediction history cleared',
      description: 'All recorded molecular analyses were removed.',
      variant: 'info',
    });
  }, [pushToast]);

  const resetDemoWorkspace = useCallback(() => {
    const initial = catalog.slice(0, 6);
    setHistory(initial);
    setActiveMoleculeState(initial[0]);
    setComparisonIds(['aspirin', 'caffeine', 'ibuprofen']);
    setSettings(DEFAULT_SETTINGS);
    pushToast({
      title: 'Workspace reset to defaults',
      description: 'Sample molecules and demo prediction history restored.',
      variant: 'success',
    });
  }, [catalog, pushToast]);

  const addToComparison = useCallback(
    (mol: AnalyzedMolecule) => {
      // Ensure custom molecules exist in history so comparison page can resolve them
      setHistory((prev) => (prev.some((m) => m.id === mol.id) ? prev : [mol, ...prev]));
      setComparisonIds((prev) => {
        if (prev.includes(mol.id)) {
          pushToast({
            title: `${mol.name} is already in comparison`,
            variant: 'info',
          });
          return prev;
        }
        if (prev.length >= 3) {
          const next = [prev[0], prev[1], mol.id];
          pushToast({
            title: `Replaced 3rd comparison slot with ${mol.name}`,
            description: 'Maximum 3 molecules can be compared simultaneously.',
            variant: 'info',
          });
          return next;
        }
        pushToast({
          title: `Added ${mol.name} to comparison`,
          variant: 'success',
        });
        return [...prev, mol.id];
      });
    },
    [pushToast]
  );

  const removeFromComparison = useCallback((id: string) => {
    setComparisonIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const setComparisonSlot = useCallback((slotIndex: number, id: string) => {
    setComparisonIds((prev) => {
      const next = [...prev];
      next[slotIndex] = id;
      return Array.from(new Set(next)).slice(0, 3);
    });
  }, []);

  const markCompoundExplored = useCallback((id: string) => {
    setExploredSet((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const value: AppContextValue = {
    activePage,
    navigate,
    catalog,
    history,
    activeMolecule,
    setActiveMolecule,
    addAnalyzedMolecule,
    deleteHistoryEntry,
    clearHistory,
    resetDemoWorkspace,
    comparisonIds,
    addToComparison,
    removeFromComparison,
    setComparisonSlot,
    exploredCount: exploredSet.size,
    markCompoundExplored,
    settings,
    updateSettings,
    toasts,
    pushToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

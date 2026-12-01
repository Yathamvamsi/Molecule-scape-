import React from 'react';
import {
  LayoutDashboard,
  FlaskConical,
  Activity,
  Network,
  Compass,
  GitCompareArrows,
  History,
  FileText,
  BookOpen,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavPage } from '../types/molecule';
import { LogoMark } from './LogoMark';

export const NAV_ITEMS: { id: NavPage; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analysis', label: 'Molecular Analysis', icon: FlaskConical },
  { id: 'prediction', label: 'Property Prediction', icon: Activity },
  { id: 'representation', label: 'Molecular Representation', icon: Network },
  { id: 'explorer', label: 'Compound Explorer', icon: Compass },
  { id: 'comparison', label: 'Molecule Comparison', icon: GitCompareArrows },
  { id: 'history', label: 'Prediction History', icon: History },
  { id: 'reports', label: 'Research Reports', icon: FileText },
  { id: 'model-info', label: 'Model Information', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activePage, navigate, settings } = useApp();

  const handleNav = (id: NavPage) => {
    navigate(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090E1A] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Lockup */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg"
          >
            <LogoMark className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 font-display whitespace-nowrap">
                MoleculeScape
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                AI Molecular Intelligence Studio
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-cyan-500 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Honest Academic Mode Footer */}
        <div className="px-4 py-3.5 border-t border-slate-200 dark:border-slate-800/80 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          <div className="font-medium text-amber-600 dark:text-amber-400">
            {settings.executionMode === 'demo' ? 'DEMO MODE' : 'API MODE'}
          </div>
          <p className="mt-0.5">
            Predictions are simulated for academic demonstration unless connected to a trained backend.
          </p>
        </div>
      </aside>
    </>
  );
};

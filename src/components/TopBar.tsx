import React from 'react';
import { Menu, FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NAV_ITEMS } from './Sidebar';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const { activePage, activeMolecule, navigate } = useApp();
  const currentItem = NAV_ITEMS.find((item) => item.id === activePage);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-14 border-b border-slate-200 dark:border-slate-800/90 bg-white/85 dark:bg-[#070B14]/85 backdrop-blur-md">
      {/* Zone 1: Page Context / Mobile Menu */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate whitespace-nowrap">
          {currentItem?.label || 'Dashboard'}
        </h1>
      </div>

      {/* Zone 2: Quiet unboxed active compound reference */}
      <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate max-w-md">
        <span>Active Compound</span>
        <span aria-hidden="true">·</span>
        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
          {activeMolecule.name}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">
          {activeMolecule.descriptors.formula}
        </span>
      </div>

      {/* Zone 3: Single Primary Action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={() => navigate('analysis')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Analyze Molecule</span>
        </button>
      </div>
    </header>
  );
};

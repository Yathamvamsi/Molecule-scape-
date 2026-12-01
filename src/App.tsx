import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ToastContainer } from './components/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { MolecularAnalysisPage } from './pages/MolecularAnalysisPage';
import { PropertyPredictionPage } from './pages/PropertyPredictionPage';
import { MolecularRepresentationPage } from './pages/MolecularRepresentationPage';
import { CompoundExplorerPage } from './pages/CompoundExplorerPage';
import { MoleculeComparisonPage } from './pages/MoleculeComparisonPage';
import { PredictionHistoryPage } from './pages/PredictionHistoryPage';
import { ResearchReportsPage } from './pages/ResearchReportsPage';
import { ModelInfoPage } from './pages/ModelInfoPage';
import { SettingsPage } from './pages/SettingsPage';

const WorkspaceShell: React.FC = () => {
  const { activePage } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'analysis':
        return <MolecularAnalysisPage />;
      case 'prediction':
        return <PropertyPredictionPage />;
      case 'representation':
        return <MolecularRepresentationPage />;
      case 'explorer':
        return <CompoundExplorerPage />;
      case 'comparison':
        return <MoleculeComparisonPage />;
      case 'history':
        return <PredictionHistoryPage />;
      case 'reports':
        return <ResearchReportsPage />;
      case 'model-info':
        return <ModelInfoPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#070B14] text-slate-900 dark:text-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <WorkspaceShell />
    </AppProvider>
  );
}

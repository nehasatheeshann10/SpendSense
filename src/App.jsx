import { useState } from 'react';
import Header from './components/Header.jsx';
import { SpendSenseProvider, useSpendSense } from './context/SpendSenseContext.jsx';
import Analytics from './pages/Analytics.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SafeToSpend from './pages/SafeToSpend.jsx';
import Simulator from './pages/Simulator.jsx';
import Transactions from './pages/Transactions.jsx';

function SpendSenseShell() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { metrics, resetToDemoData, clearAllData } = useSpendSense();

  const renderPage = () => {
    switch (activeTab) {
      case 'transactions':
        return <Transactions />;
      case 'analytics':
        return <Analytics />;
      case 'safe-to-spend':
        return <SafeToSpend />;
      case 'simulator':
        return <Simulator />;
      case 'dashboard':
      default:
        return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#252923] flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        metrics={metrics}
        onResetDemo={resetToDemoData}
        onClearAll={clearAllData}
      />
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-7 sm:px-8 sm:py-9">
        {renderPage()}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <SpendSenseProvider>
      <SpendSenseShell />
    </SpendSenseProvider>
  );
}

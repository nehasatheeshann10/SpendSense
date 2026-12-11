import {
  BarChart3,
  Calculator,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatINR } from '../utils/validation.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: Receipt },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'safe-to-spend', label: 'Budget', icon: ShieldCheck },
  { id: 'simulator', label: 'What-If Simulator', icon: Calculator },
];

export default function Header({ activeTab, onSelectTab, metrics, onResetDemo, onClearAll }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNav = (id) => {
    onSelectTab(id);
    setMobileOpen(false);
  };

  const isSafePositive = metrics.safeToSpend >= 0;

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAE7E0] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#315C4C] text-white">
            <Wallet className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <span className="block text-[15px] font-semibold tracking-tight text-[#252923]">
              SpendSense
            </span>
            <span className="hidden sm:block text-[11px] leading-none text-[#777970]">
              Student Finance
            </span>
          </div>
        </button>

        {/* Desktop Horizontal Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[14px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315C4C]/40 ${
                  active
                    ? 'bg-[#EBF3EE] font-semibold text-[#315C4C]'
                    : 'font-medium text-[#5C5F56] hover:bg-[#F5F2EC] hover:text-[#252923]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-[#315C4C]' : 'text-[#5C5F56]'}`}
                  strokeWidth={1.75}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Profile / Status / Settings Area */}
        <div className="flex items-center gap-2.5">
          <div className="hidden md:flex items-center gap-3 rounded-lg border border-[#EAE7E0] bg-[#F8F5EF] px-3 py-1.5">
            <div className="text-right">
              <span className="block text-[10px] font-medium uppercase tracking-wider text-[#777970]">
                Safe-to-Spend
              </span>
              <span
                className={`tabular-nums text-xs font-semibold ${
                  isSafePositive ? 'text-[#438568]' : 'text-[#C46F68]'
                }`}
              >
                {formatINR(metrics.safeToSpend)}
              </span>
            </div>
          </div>

          {/* Settings / Data Menu */}
          <div className="relative" ref={settingsRef}>
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EAE7E0] bg-white px-3 text-xs font-medium text-[#252923] hover:bg-[#F5F2EC] transition-colors"
              aria-expanded={settingsOpen}
              aria-label="Workspace settings"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#315C4C]/12 text-[11px] font-semibold text-[#315C4C]">
                S
              </span>
              <span className="hidden sm:inline">Workspace</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#777970]" />
            </button>

            {settingsOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#EAE7E0] bg-white p-2 shadow-[0_8px_24px_rgba(37,41,35,0.08)]">
                <div className="border-b border-[#EAE7E0] px-3 py-2">
                  <p className="text-xs font-medium text-[#252923]">Local-first Ledger</p>
                  <p className="mt-0.5 text-[11px] text-[#777970]">
                    Balance: <span className="tabular-nums font-medium text-[#252923]">{formatINR(metrics.currentBalance)}</span>
                  </p>
                </div>
                <div className="mt-1 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setSettingsOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#252923] hover:bg-[#F5F2EC] transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#315C4C]" />
                    Reset to Demo Data
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setSettingsOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#C46F68] hover:bg-[#C46F68]/8 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear All Data
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE7E0] bg-white text-[#252923] hover:bg-[#F5F2EC] lg:hidden"
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EAE7E0] bg-white px-4 py-3 lg:hidden">
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[14px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315C4C]/40 ${
                    active
                      ? 'bg-[#EBF3EE] font-semibold text-[#315C4C]'
                      : 'font-medium text-[#5C5F56] hover:bg-[#F5F2EC] hover:text-[#252923]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-[#315C4C]' : 'text-[#5C5F56]'}`}
                    strokeWidth={1.75}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

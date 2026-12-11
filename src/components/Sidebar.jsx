import {
  BarChart3,
  Calculator,
  LayoutDashboard,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: Receipt },
  { id: 'analytics', label: 'Analytics & Insights', icon: BarChart3 },
  { id: 'safe-to-spend', label: 'Safe-to-Spend & Survival', icon: ShieldCheck },
  { id: 'simulator', label: 'What-If Simulator', icon: Calculator },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  onResetDemo,
  onClearAll,
}) {
  const handleNav = (id) => {
    onSelectTab(id);
    onClose?.();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#17212B]/25 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#E5E7EB] bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F8FAFC] text-[#0F766E]">
              <Wallet className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight text-[#17212B]">
                SpendSense
              </h1>
              <p className="text-[11px] leading-tight text-[#64748B]">
                Spend smarter. Stay in control.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#17212B] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#F0FDFA] text-[#0F766E]'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#17212B]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-[#0F766E]' : 'text-[#64748B]'}`}
                  strokeWidth={1.75}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E5E7EB] p-4 space-y-2.5">
          <p className="text-[11px] leading-relaxed text-[#64748B]">
            Local-first storage. Sample dataset labelled for demo.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onResetDemo}
              className="flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#17212B] hover:bg-[#F8FAFC] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#64748B]" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#64748B] hover:border-red-200 hover:text-red-700 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

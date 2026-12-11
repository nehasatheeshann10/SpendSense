import { CalendarClock, CheckCircle2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useSpendSense } from '../context/SpendSenseContext.jsx';
import { formatINR, parseAmount } from '../utils/validation.js';

export default function SafeToSpend() {
  const {
    budget,
    metrics,
    survival,
    manualDailyEstimate,
    setManualDailyEstimate,
    updateBudget,
    addEssential,
    toggleEssentialPaid,
    deleteEssential,
  } = useSpendSense();

  const [newEssName, setNewEssName] = useState('');
  const [newEssAmount, setNewEssAmount] = useState('');

  const handleAddEssential = (e) => {
    e.preventDefault();
    const amt = parseAmount(newEssAmount);
    if (!newEssName.trim() || !Number.isFinite(amt) || amt <= 0) return;
    addEssential(newEssName.trim(), amt);
    setNewEssName('');
    setNewEssAmount('');
  };

  const essentials = budget.essentials || [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-[#EAE7E0] pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#252923]">
          Budget & Safe-to-Spend
        </h1>
        <p className="mt-1 text-sm text-[#777970]">
          Protect upcoming essential expenses and savings targets, and track how long your balance
          lasts.
        </p>
      </div>

      {/* Top Breakdown + Survival */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#315C4C]" strokeWidth={1.75} />
            <h2 className="text-[17px] font-medium text-[#252923]">Safe-to-Spend Breakdown</h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between py-1">
              <span className="text-[#777970]">Current Balance</span>
              <span className="tabular-nums font-semibold text-[#252923]">
                {formatINR(metrics.currentBalance)}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-[#777970]">− Unpaid Essential Expenses</span>
              <span className="tabular-nums font-medium text-[#C28B45]">
                −{formatINR(metrics.unpaidEssentials)}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-[#777970]">− Reserved Savings</span>
              <span className="tabular-nums font-medium text-[#315C4C]">
                −{formatINR(metrics.reservedSavings)}
              </span>
            </div>
            <div className="border-t border-[#EAE7E0] pt-3.5 flex items-center justify-between">
              <span className="font-semibold text-[#252923]">Safe-to-Spend</span>
              <span
                className={`tabular-nums text-2xl font-semibold tracking-tight ${
                  metrics.safeToSpend >= 0 ? 'text-[#438568]' : 'text-[#C46F68]'
                }`}
              >
                {formatINR(metrics.safeToSpend)}
              </span>
            </div>
          </div>

          <p className="rounded-lg bg-[#F5F2EC] p-3.5 text-[13px] leading-relaxed text-[#5C5F56]">
            This is a budgeting estimate based on the unpaid essentials and savings target you
            entered, keeping committed funds separate from discretionary spending.
          </p>
        </div>

        {/* Allowance Survival Card */}
        <div className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#315C4C]" strokeWidth={1.75} />
            <h2 className="text-[17px] font-medium text-[#252923]">Allowance Survival Estimate</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-[#EAE7E0] bg-[#F8F5EF] p-4">
              <span className="text-xs text-[#777970]">Estimated Survival</span>
              <p className="mt-1.5 tabular-nums text-2xl font-semibold text-[#315C4C]">
                {survival.estimatedDays != null ? `${survival.estimatedDays} days` : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-[#EAE7E0] bg-[#F8F5EF] p-4">
              <span className="text-xs text-[#777970]">Next Allowance</span>
              <p className="mt-1.5 tabular-nums text-2xl font-semibold text-[#252923]">
                {metrics.daysUntilAllowance != null ? `${metrics.daysUntilAllowance} days` : 'Not set'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-[13px] text-[#5C5F56]">
            <p>
              Average daily spend:{' '}
              <span className="font-medium text-[#252923] tabular-nums">
                {formatINR(survival.avgDailySpend)}/day
              </span>
              {survival.hasHistory && ` (over ${survival.windowDays} calendar days)`}
            </p>
            {survival.excludedOneOffCount > 0 && (
              <p>
                Excluded {survival.excludedOneOffCount} one-off expense(s) from daily average.
              </p>
            )}
          </div>

          {(!survival.hasHistory || survival.avgDailySpend === 0) && (
            <div className="rounded-lg border border-[#C28B45]/30 bg-[#C28B45]/10 p-3.5 space-y-2">
              <p className="text-xs text-[#252923]">
                Not enough recurring expense history yet. Enter an estimated daily spend to compute
                survival days:
              </p>
              <input
                type="number"
                min="0"
                placeholder="e.g. 120"
                value={manualDailyEstimate}
                onChange={(e) => setManualDailyEstimate(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 text-xs text-[#252923] focus:border-[#315C4C] focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Budget Settings & Essentials List */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-6 space-y-4">
          <h2 className="text-[17px] font-medium text-[#252923]">Balance & Budget Settings</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#777970]">
                Starting Balance (₹)
              </label>
              <input
                type="number"
                value={budget.startingBalance}
                onChange={(e) =>
                  updateBudget({ startingBalance: parseAmount(e.target.value) || 0 })
                }
                className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#777970]">
                Balance As-Of Date
              </label>
              <input
                type="date"
                value={budget.asOfDate || ''}
                onChange={(e) => updateBudget({ asOfDate: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#777970]">
                Monthly Allowance (₹)
              </label>
              <input
                type="number"
                value={budget.monthlyAllowance}
                onChange={(e) =>
                  updateBudget({ monthlyAllowance: parseAmount(e.target.value) || 0 })
                }
                className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#777970]">
                Next Allowance Date
              </label>
              <input
                type="date"
                value={budget.nextAllowanceDate || ''}
                onChange={(e) => updateBudget({ nextAllowanceDate: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#777970]">
                Reserved Savings (₹)
              </label>
              <input
                type="number"
                value={budget.reservedSavings}
                onChange={(e) =>
                  updateBudget({ reservedSavings: parseAmount(e.target.value) || 0 })
                }
                className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#777970]">
                Weekly Budget Target (₹)
              </label>
              <input
                type="number"
                value={budget.weeklyBudgetTarget}
                onChange={(e) =>
                  updateBudget({ weeklyBudgetTarget: parseAmount(e.target.value) || 0 })
                }
                className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
              />
            </div>
          </div>
          <p className="text-[12px] leading-relaxed text-[#5C5F56]">
            Current Balance is automatically derived from Starting Balance plus transactions dated
            on or after the As-Of Date.
          </p>
        </div>

        <div className="surface-card p-6 space-y-4">
          <div>
            <h2 className="text-[17px] font-medium text-[#252923]">Essential Expenses</h2>
            <p className="mt-0.5 text-[13px] text-[#5C5F56]">
              Mark items as paid once logged so they are not subtracted twice.
            </p>
          </div>

          <form onSubmit={handleAddEssential} className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="e.g. Hostel Mess Fee"
              value={newEssName}
              onChange={(e) => setNewEssName(e.target.value)}
              className="h-9 flex-1 min-w-[140px] rounded-lg border border-[#EAE7E0] bg-white px-3 text-xs text-[#252923] placeholder-[#777970]/60 focus:border-[#315C4C] focus:outline-none"
            />
            <input
              type="number"
              placeholder="Amount ₹"
              value={newEssAmount}
              onChange={(e) => setNewEssAmount(e.target.value)}
              className="h-9 w-28 rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-xs text-[#252923] placeholder-[#777970]/60 focus:border-[#315C4C] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#315C4C] px-3.5 text-xs font-medium text-white hover:bg-[#274B3E] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          {essentials.length === 0 ? (
            <p className="text-xs text-[#777970]">No essentials added yet.</p>
          ) : (
            <ul className="divide-y divide-[#EAE7E0]/80">
              {essentials.map((item) => (
                <li key={item.id} className="flex items-center justify-between py-3 text-xs">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(item.isPaid)}
                      onChange={() => toggleEssentialPaid(item.id)}
                      className="h-4 w-4 rounded border-[#EAE7E0] text-[#315C4C] focus:ring-[#315C4C]"
                    />
                    <span
                      className={
                        item.isPaid ? 'line-through text-[#777970]' : 'font-medium text-[#252923]'
                      }
                    >
                      {item.name}
                    </span>
                    {item.isPaid && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#438568]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#438568]">
                        <CheckCircle2 className="h-3 w-3" /> Paid
                      </span>
                    )}
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums font-medium text-[#252923]">
                      {formatINR(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteEssential(item.id)}
                      className="rounded-md p-1 text-[#777970] hover:bg-[#C46F68]/10 hover:text-[#C46F68]"
                      title="Delete essential"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

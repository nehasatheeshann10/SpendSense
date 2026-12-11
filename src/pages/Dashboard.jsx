import { ArrowRight, Clock } from 'lucide-react';
import { useState } from 'react';
import { CategoryBarChart } from '../components/ExpenseChart.jsx';
import InsightCard from '../components/InsightCard.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import { useSpendSense } from '../context/SpendSenseContext.jsx';
import { simulatePurchase } from '../utils/calculations.js';
import { formatINR } from '../utils/validation.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function Dashboard({ onNavigate }) {
  const { metrics, survival, categoryBreakdown, insights } = useSpendSense();
  const [quickAmount, setQuickAmount] = useState('1500');

  const sim = simulatePurchase(metrics, survival, quickAmount);

  const survivalHeadline =
    survival.estimatedDays != null ? `~${survival.estimatedDays} days` : 'Needs data';

  const survivalSub = survival.hasHistory
    ? `${formatINR(survival.avgDailySpend)}/day over ${survival.windowDays}d${
        metrics.daysUntilAllowance != null
          ? ` · Next allowance in ${metrics.daysUntilAllowance}d`
          : ''
      }`
    : 'Add expenses to estimate daily burn rate';

  const statusTone =
    sim.status === 'within_budget'
      ? {
          box: 'border-[#438568]/25 bg-[#438568]/8',
          title: 'text-[#438568]',
          value: 'text-[#438568]',
        }
      : sim.status === 'dips_into_reserved'
        ? {
            box: 'border-[#C28B45]/30 bg-[#C28B45]/10',
            title: 'text-[#C28B45]',
            value: 'text-[#C28B45]',
          }
        : {
            box: 'border-[#C46F68]/30 bg-[#C46F68]/10',
            title: 'text-[#C46F68]',
            value: 'text-[#C46F68]',
          };

  return (
    <div className="space-y-8">
      {/* Greeting & Welcome Header */}
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE7E0] pb-6">
        <div>
          <p className="text-xs font-medium text-[#777970]">{getFormattedDate()}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#252923] sm:text-[28px]">
            {getGreeting()}, welcome back
          </h1>
          <p className="mt-1 text-sm text-[#777970]">
            Here is your current allowance health, safe spending limit, and recent activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#315C4C] px-4 text-xs font-medium text-white hover:bg-[#274B3E] transition-colors"
          >
            Add Transaction
          </button>
          <button
            type="button"
            onClick={() => onNavigate('safe-to-spend')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EAE7E0] bg-white px-4 text-xs font-medium text-[#252923] hover:bg-[#F5F2EC] transition-colors"
          >
            Budget Settings
          </button>
        </div>
      </section>

      {/* Financial Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Current Balance"
          value={formatINR(metrics.currentBalance)}
          sublabel={`Monthly allowance: ${formatINR(metrics.monthlyAllowance)}`}
        />
        <SummaryCard
          title="Safe-to-Spend"
          value={formatINR(metrics.safeToSpend)}
          sublabel={`After ${formatINR(metrics.unpaidEssentials)} essentials & ${formatINR(metrics.reservedSavings)} savings`}
          valueTone={metrics.safeToSpend >= 0 ? 'positive' : 'negative'}
          variant={metrics.safeToSpend >= 0 ? 'highlight' : 'default'}
          badge={
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                metrics.safeToSpend >= 0
                  ? 'bg-[#438568]/12 text-[#315C4C]'
                  : 'bg-[#C46F68]/12 text-[#C46F68]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  metrics.safeToSpend >= 0 ? 'bg-[#438568]' : 'bg-[#C46F68]'
                }`}
              />
              {metrics.safeToSpend >= 0 ? 'Available' : 'Over limit'}
            </span>
          }
        />
        <SummaryCard
          title="Total Expenses"
          value={formatINR(metrics.totalExpenses)}
          sublabel={`Allowance survival: ${survivalHeadline}`}
          badge={
            <span className="inline-flex items-center gap-1 rounded-md bg-[#C28B45]/10 px-2 py-0.5 text-[11px] font-medium text-[#C28B45]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C28B45]" />
              Outflow
            </span>
          }
        />
        <SummaryCard
          title="Savings Reserved"
          value={formatINR(metrics.reservedSavings)}
          sublabel={survivalSub}
          badge={
            <span className="inline-flex items-center gap-1 rounded-md bg-[#315C4C]/10 px-2 py-0.5 text-[11px] font-medium text-[#315C4C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#315C4C]" />
              Protected
            </span>
          }
        />
      </section>

      {/* Allowance Survival Overview (Open Strip) */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAE7E0] bg-[#F5F2EC] px-5 py-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#EAE7E0] text-[#315C4C]">
            <Clock className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="text-[13px] leading-relaxed text-[#5C5F56]">
            <span className="font-medium text-[#252923]">Allowance survival overview: </span>
            {survival.estimatedDays != null ? (
              <>
                At{' '}
                <span className="font-medium text-[#252923] tabular-nums">
                  {formatINR(survival.avgDailySpend)}/day
                </span>{' '}
                ({survival.windowDays}-day calendar average), your balance lasts{' '}
                <span className="font-medium text-[#252923]">{survival.estimatedDays} days</span>
                {metrics.daysUntilAllowance != null && (
                  <>
                    {' '}
                    — your next allowance arrives in{' '}
                    <span className="font-medium text-[#315C4C]">
                      {metrics.daysUntilAllowance} days
                    </span>
                    .
                  </>
                )}
              </>
            ) : (
              <span>
                Not enough expense history yet. Open Budget to enter a daily spend estimate.
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('safe-to-spend')}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#315C4C] hover:underline"
        >
          Adjust budget <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Main Multi-Column Composition: Spending Chart + Quick Purchase Calculator */}
      <section className="grid gap-6 lg:grid-cols-5">
        <div className="surface-card lg:col-span-3 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[17px] font-medium text-[#252923]">Spending by Category</h2>
              <p className="mt-0.5 text-[13px] text-[#5C5F56]">
                Distribution of recorded expenses across categories
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-[#315C4C] hover:underline"
            >
              View analytics
            </button>
          </div>
          <CategoryBarChart data={categoryBreakdown} />
        </div>

        <div className="surface-card lg:col-span-2 flex flex-col justify-between p-6 space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-medium text-[#252923]">Quick Purchase Check</h2>
                <p className="mt-0.5 text-[13px] text-[#5C5F56]">
                  Test against {formatINR(metrics.safeToSpend)} Safe-to-Spend
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="text-xs font-medium text-[#315C4C] hover:underline shrink-0"
              >
                Compare A vs B
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#777970]">
                Planned purchase amount (₹)
              </label>
              <input
                type="number"
                min="0"
                step="50"
                value={quickAmount}
                onChange={(e) => setQuickAmount(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-base font-semibold text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[300, 800, 1500, 2500].map((preset) => {
                  const isSelected = String(preset) === String(quickAmount);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuickAmount(String(preset))}
                      className={`h-7 rounded-md border px-2.5 tabular-nums text-xs font-medium transition-colors ${
                        isSelected
                          ? 'border-[#315C4C] bg-[#315C4C] text-white'
                          : 'border-[#EAE7E0] bg-[#F8F5EF] text-[#777970] hover:text-[#252923]'
                      }`}
                    >
                      {formatINR(preset)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={`rounded-lg border p-4 space-y-1.5 ${statusTone.box}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-semibold ${statusTone.title}`}>
                {sim.statusLabel}
              </span>
              <span className={`tabular-nums text-sm font-semibold ${statusTone.value}`}>
                {formatINR(sim.remainingSafeToSpend)} left
              </span>
            </div>
            <p className="text-[13px] text-[#5C5F56]">
              {sim.withinDiscretionary
                ? 'Your unpaid essentials and reserved savings remain untouched.'
                : sim.exceedsBalance
                  ? 'This exceeds your entire current balance.'
                  : 'This dips into your reserved savings or unpaid essentials.'}
            </p>
            {sim.newSurvivalDays != null && (
              <p className="text-[12px] text-[#5C5F56]">
                Estimated survival after purchase: {sim.newSurvivalDays} days
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Open Lower Section: Recent Transactions + Key Spending Insights */}
      <section className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-medium text-[#252923]">Recent Transactions</h2>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#315C4C] hover:underline"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <TransactionTable limit={5} hideTitle />
        </div>

        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-medium text-[#252923]">Key Spending Insights</h2>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-[#315C4C] hover:underline"
            >
              View all
            </button>
          </div>
          <div className="space-y-3">
            {insights.slice(0, 3).map((ins) => (
              <InsightCard key={ins.id} insight={ins} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

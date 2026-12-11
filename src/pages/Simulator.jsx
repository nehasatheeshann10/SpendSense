import { AlertTriangle, CheckCircle2, Scale, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useSpendSense } from '../context/SpendSenseContext.jsx';
import { simulatePurchase } from '../utils/calculations.js';
import { formatINR } from '../utils/validation.js';

function ScenarioCard({ title, label, onLabelChange, amount, onAmountChange, result }) {
  const statusStyles = {
    within_budget: {
      badge: 'border-[#438568]/25 bg-[#438568]/10 text-[#438568]',
      Icon: CheckCircle2,
    },
    dips_into_reserved: {
      badge: 'border-[#C28B45]/25 bg-[#C28B45]/10 text-[#C28B45]',
      Icon: AlertTriangle,
    },
    exceeds_balance: {
      badge: 'border-[#C46F68]/25 bg-[#C46F68]/10 text-[#C46F68]',
      Icon: XCircle,
    },
  };

  const style = statusStyles[result.status] || statusStyles.within_budget;
  const Icon = style.Icon;

  return (
    <div className="surface-card p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-[#EAE7E0] pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#315C4C]">
          {title}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${style.badge}`}
        >
          <Icon className="h-3.5 w-3.5" />
          {result.statusLabel}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#777970]">
            Item / Purpose
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => onLabelChange(e.target.value)}
            placeholder="e.g. Wireless Earbuds"
            className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#777970]">
            Planned Amount (₹)
          </label>
          <input
            type="number"
            min="0"
            step="50"
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-sm font-semibold text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
          />
        </div>
      </div>

      <div className="rounded-lg border border-[#EAE7E0] bg-[#F8F5EF] p-4 space-y-3">
        <div className="grid grid-cols-2 gap-4 text-[13px]">
          <div>
            <span className="text-[#5C5F56]">Remaining Safe-to-Spend</span>
            <p
              className={`mt-1 tabular-nums text-lg font-semibold ${
                result.remainingSafeToSpend >= 0 ? 'text-[#438568]' : 'text-[#C46F68]'
              }`}
            >
              {formatINR(result.remainingSafeToSpend)}
            </p>
          </div>
          <div>
            <span className="text-[#5C5F56]">New Balance</span>
            <p className="mt-1 tabular-nums text-lg font-semibold text-[#252923]">
              {formatINR(result.newBalance)}
            </p>
          </div>
        </div>

        <div className="border-t border-[#EAE7E0] pt-3 text-[13px] text-[#5C5F56] space-y-1.5">
          <div className="flex items-center justify-between">
            <span>Essentials / Reserved Savings affected</span>
            <span
              className={`font-medium ${
                result.affectsReservedOrEssentials ? 'text-[#C28B45]' : 'text-[#438568]'
              }`}
            >
              {result.affectsReservedOrEssentials ? 'Yes' : 'No'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Estimated survival after purchase</span>
            <span className="font-medium text-[#252923] tabular-nums">
              {result.newSurvivalDays != null ? `${result.newSurvivalDays} days` : 'N/A'}
              {result.survivalDeltaDays != null && result.survivalDeltaDays !== 0 && (
                <span className="ml-1 text-[#777970]">({result.survivalDeltaDays} days)</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Simulator() {
  const { metrics, survival } = useSpendSense();
  const [labelA, setLabelA] = useState('Headphones');
  const [amountA, setAmountA] = useState('1500');
  const [labelB, setLabelB] = useState('Sneakers');
  const [amountB, setAmountB] = useState('2400');

  const resA = simulatePurchase(metrics, survival, amountA);
  const resB = simulatePurchase(metrics, survival, amountB);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-[#EAE7E0] pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#252923]">What-If Simulator</h1>
        <p className="mt-1 text-sm text-[#777970]">
          Compare two planned purchases side-by-side to see their impact on your Safe-to-Spend and
          allowance survival.
        </p>
      </div>

      {/* Reference Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAE7E0] bg-[#F5F2EC] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAE7E0] bg-white text-[#315C4C]">
            <Scale className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="text-[13px] text-[#5C5F56]">
            <span className="font-medium text-[#252923]">Baseline budget: </span>
            Safe-to-Spend{' '}
            <span className="tabular-nums font-semibold text-[#438568]">
              {formatINR(metrics.safeToSpend)}
            </span>{' '}
            · Current Balance{' '}
            <span className="tabular-nums font-semibold text-[#252923]">
              {formatINR(metrics.currentBalance)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ScenarioCard
          title="Scenario A"
          label={labelA}
          onLabelChange={setLabelA}
          amount={amountA}
          onAmountChange={setAmountA}
          result={resA}
        />
        <ScenarioCard
          title="Scenario B"
          label={labelB}
          onLabelChange={setLabelB}
          amount={amountB}
          onAmountChange={setAmountB}
          result={resB}
        />
      </div>
    </div>
  );
}

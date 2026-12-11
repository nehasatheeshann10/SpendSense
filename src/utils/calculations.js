import { CATEGORY_COLORS, normalizeSmallSpendLabel } from './categorisation.js';
import { addDays, daysBetween, todayYMD } from './dates.js';
import { round2 } from './validation.js';

export function calculateCurrentBalance(transactions, budget) {
  const startingBalance = Number(budget?.startingBalance) || 0;
  const asOfDate = budget?.asOfDate || '1970-01-01';

  let netDelta = 0;
  for (const txn of transactions) {
    if (!txn.date || txn.date < asOfDate) continue;
    if (txn.type === 'income') {
      netDelta += Number(txn.amount) || 0;
    } else if (txn.type === 'expense') {
      netDelta -= Number(txn.amount) || 0;
    }
  }
  return round2(startingBalance + netDelta);
}

export function calculateSummaryMetrics(transactions, budget, today = todayYMD()) {
  const currentBalance = calculateCurrentBalance(transactions, budget);
  const essentials = Array.isArray(budget?.essentials) ? budget.essentials : [];

  const totalEssentials = round2(
    essentials.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  );
  const unpaidEssentials = round2(
    essentials
      .filter((item) => !item.isPaid)
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  );
  const reservedSavings = round2(Number(budget?.reservedSavings) || 0);
  const safeToSpend = round2(currentBalance - unpaidEssentials - reservedSavings);

  let totalExpenses = 0;
  let totalIncome = 0;
  for (const txn of transactions) {
    const amt = Number(txn.amount) || 0;
    if (txn.type === 'expense') totalExpenses += amt;
    else if (txn.type === 'income') totalIncome += amt;
  }

  const daysUntilAllowance = budget?.nextAllowanceDate
    ? Math.max(0, daysBetween(today, budget.nextAllowanceDate))
    : null;

  return {
    currentBalance,
    monthlyAllowance: round2(Number(budget?.monthlyAllowance) || 0),
    totalExpenses: round2(totalExpenses),
    totalIncome: round2(totalIncome),
    totalEssentials,
    unpaidEssentials,
    reservedSavings,
    safeToSpend,
    weeklyBudgetTarget: round2(Number(budget?.weeklyBudgetTarget) || 0),
    daysUntilAllowance,
  };
}

/**
 * Estimates allowance survival over a rolling 14-calendar-day window,
 * counting zero-spend days as ₹0 and excluding income + one-off expenses.
 */
export function calculateAllowanceSurvival(
  transactions,
  currentBalance,
  today = todayYMD(),
  windowSize = 14,
  manualDailySpend = null
) {
  const eligible = transactions.filter(
    (t) => t.type === 'expense' && !t.isOneOff && t.date && t.date <= today
  );

  if (eligible.length === 0) {
    const fallbackDaily = Number(manualDailySpend) > 0 ? round2(manualDailySpend) : 0;
    const estimatedDays =
      fallbackDaily > 0 ? Math.floor(Math.max(0, currentBalance) / fallbackDaily) : null;
    return {
      hasHistory: false,
      avgDailySpend: fallbackDaily,
      windowDays: 0,
      windowTotal: 0,
      estimatedDays,
      usingManualEstimate: fallbackDaily > 0,
      excludedOneOffCount: transactions.filter((t) => t.type === 'expense' && t.isOneOff).length,
    };
  }

  let earliestDate = eligible[0].date;
  for (const t of eligible) {
    if (t.date < earliestDate) earliestDate = t.date;
  }

  const windowStart = addDays(today, -(windowSize - 1));
  const effectiveStart = earliestDate > windowStart ? earliestDate : windowStart;
  const windowDays = Math.max(1, Math.min(windowSize, daysBetween(effectiveStart, today) + 1));

  let windowTotal = 0;
  for (const t of eligible) {
    if (t.date >= effectiveStart && t.date <= today) {
      windowTotal += Number(t.amount) || 0;
    }
  }
  windowTotal = round2(windowTotal);

  const avgDailySpend = round2(windowTotal / windowDays);
  const effectiveDaily =
    avgDailySpend > 0
      ? avgDailySpend
      : Number(manualDailySpend) > 0
        ? round2(manualDailySpend)
        : 0;

  const estimatedDays =
    effectiveDaily > 0 ? Math.floor(Math.max(0, currentBalance) / effectiveDaily) : null;

  return {
    hasHistory: true,
    avgDailySpend,
    windowDays,
    windowTotal,
    estimatedDays,
    usingManualEstimate: avgDailySpend === 0 && effectiveDaily > 0,
    excludedOneOffCount: transactions.filter((t) => t.type === 'expense' && t.isOneOff).length,
  };
}

export function simulatePurchase(metrics, survival, purchaseAmountRaw) {
  const purchaseAmount = round2(Math.max(0, Number(purchaseAmountRaw) || 0));
  const remainingSafeToSpend = round2(metrics.safeToSpend - purchaseAmount);
  const newBalance = round2(metrics.currentBalance - purchaseAmount);
  const withinDiscretionary = remainingSafeToSpend >= 0;
  const exceedsBalance = newBalance < 0;
  const affectsReservedOrEssentials = !withinDiscretionary;

  const daily = survival.avgDailySpend > 0 ? survival.avgDailySpend : 0;
  const newSurvivalDays = daily > 0 ? Math.floor(Math.max(0, newBalance) / daily) : null;
  const survivalDeltaDays =
    survival.estimatedDays != null && newSurvivalDays != null
      ? newSurvivalDays - survival.estimatedDays
      : null;

  let status = 'within_budget';
  let statusLabel = 'Within Safe-to-Spend';
  if (exceedsBalance) {
    status = 'exceeds_balance';
    statusLabel = 'Exceeds Current Balance';
  } else if (affectsReservedOrEssentials) {
    status = 'dips_into_reserved';
    statusLabel = 'Dips into Essentials / Savings';
  }

  return {
    purchaseAmount,
    remainingSafeToSpend,
    newBalance,
    withinDiscretionary,
    affectsReservedOrEssentials,
    exceedsBalance,
    newSurvivalDays,
    survivalDeltaDays,
    status,
    statusLabel,
  };
}

export function calculateCategoryBreakdown(transactions) {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpenses = round2(expenses.reduce((s, t) => s + (Number(t.amount) || 0), 0));
  const map = new Map();

  for (const t of expenses) {
    const cat = t.category || 'Other';
    const prev = map.get(cat) || { category: cat, total: 0, count: 0 };
    prev.total = round2(prev.total + (Number(t.amount) || 0));
    prev.count += 1;
    map.set(cat, prev);
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      average: round2(item.total / item.count),
      percentage: totalExpenses > 0 ? round2((item.total / totalExpenses) * 100) : 0,
      color: CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other,
    }))
    .sort((a, b) => b.total - a.total);
}

export function calculateWeeklyTrend(transactions, today = todayYMD(), numWeeks = 4) {
  const expenses = transactions.filter((t) => t.type === 'expense' && t.date && t.date <= today);
  const buckets = [];

  for (let i = numWeeks - 1; i >= 0; i--) {
    const end = addDays(today, -i * 7);
    const start = addDays(end, -6);
    let total = 0;
    let count = 0;
    for (const t of expenses) {
      if (t.date >= start && t.date <= end) {
        total += Number(t.amount) || 0;
        count += 1;
      }
    }
    const label = i === 0 ? 'Last 7d' : `${i * 7 + 1}-${(i + 1) * 7}d ago`;
    buckets.push({
      label,
      start,
      end,
      total: round2(total),
      count,
    });
  }

  return buckets;
}

export function calculateRepeatedSmallSpends(transactions, threshold = 150, minCount = 2) {
  const smallExpenses = transactions.filter(
    (t) => t.type === 'expense' && (Number(t.amount) || 0) <= threshold
  );

  const groups = new Map();
  for (const t of smallExpenses) {
    const label = normalizeSmallSpendLabel(t.description);
    const prev = groups.get(label) || { label, count: 0, total: 0, category: t.category };
    prev.count += 1;
    prev.total = round2(prev.total + (Number(t.amount) || 0));
    groups.set(label, prev);
  }

  return Array.from(groups.values())
    .filter((g) => g.count >= minCount)
    .map((g) => ({
      ...g,
      avgAmount: round2(g.total / g.count),
      annualisedTotal: round2(g.total * 12),
    }))
    .sort((a, b) => b.total - a.total);
}

export function getTopExpenses(transactions, limit = 5) {
  return transactions
    .filter((t) => t.type === 'expense')
    .slice()
    .sort((a, b) => Number(b.amount) - Number(a.amount))
    .slice(0, limit);
}

export function getLast7DaysExpenseTotal(transactions, today = todayYMD()) {
  const start = addDays(today, -6);
  const total = transactions
    .filter((t) => t.type === 'expense' && t.date >= start && t.date <= today)
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  return round2(total);
}

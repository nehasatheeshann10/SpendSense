import {
  calculateCategoryBreakdown,
  calculateRepeatedSmallSpends,
  getLast7DaysExpenseTotal,
} from './calculations.js';
import { todayYMD } from './dates.js';
import { formatINR, round2 } from './validation.js';

export function generateInsights(transactions, budget, metrics, survival, today = todayYMD()) {
  const insights = [];
  const expenses = transactions.filter((t) => t.type === 'expense');

  if (expenses.length === 0) {
    insights.push({
      id: 'no_expenses',
      type: 'info',
      severity: 'info',
      title: 'No expense history recorded yet',
      metric: '₹0 spent',
      detail: 'Add a manual expense or import a CSV to unlock category breakdowns, repeated-spend alerts, and survival estimates.',
    });
    return insights;
  }

  // 1. Repeated small purchases
  const repeated = calculateRepeatedSmallSpends(transactions, 150, 3);
  if (repeated.length > 0) {
    const top = repeated[0];
    insights.push({
      id: 'repeated_small_spend',
      type: 'repeated',
      severity: 'warning',
      title: `Repeated small spend: ${top.label}`,
      metric: `${formatINR(top.total)} (${top.count}x)`,
      detail: `You spent ${formatINR(top.total)} across ${top.count} purchases (~${formatINR(top.avgAmount)} each). At this pace, that is ${formatINR(top.annualisedTotal)}/year.`,
    });
  }

  // 2. Highest spending category
  const breakdown = calculateCategoryBreakdown(transactions);
  if (breakdown.length > 0) {
    const topCat = breakdown[0];
    insights.push({
      id: 'highest_category',
      type: 'category',
      severity: 'neutral',
      title: `Highest spending category: ${topCat.category}`,
      metric: `${formatINR(topCat.total)} (${topCat.percentage}%)`,
      detail: `${topCat.category} accounts for ${topCat.percentage}% of your recorded expenses across ${topCat.count} transaction${topCat.count > 1 ? 's' : ''}.`,
    });
  }

  // 3. Weekly budget comparison
  const weeklyTarget = Number(budget?.weeklyBudgetTarget) || 0;
  if (weeklyTarget > 0) {
    const last7Total = getLast7DaysExpenseTotal(transactions, today);
    const diff = round2(last7Total - weeklyTarget);
    if (diff > 0) {
      insights.push({
        id: 'weekly_budget_over',
        type: 'weekly',
        severity: 'warning',
        title: 'Last 7 days exceeded weekly target',
        metric: `+${formatINR(diff)} over`,
        detail: `You spent ${formatINR(last7Total)} in the last 7 days against your ${formatINR(weeklyTarget)} weekly target.`,
      });
    } else {
      insights.push({
        id: 'weekly_budget_ok',
        type: 'weekly',
        severity: 'positive',
        title: 'Within weekly spending target',
        metric: `${formatINR(Math.abs(diff))} left`,
        detail: `You spent ${formatINR(last7Total)} of your ${formatINR(weeklyTarget)} weekly target over the last 7 days.`,
      });
    }
  }

  // 4. Essential buffer & allowance horizon check
  const bufferThreshold = round2(metrics.currentBalance * 0.15);
  if (metrics.safeToSpend <= 0) {
    insights.push({
      id: 'buffer_critical',
      type: 'buffer',
      severity: 'critical',
      title: 'Safe-to-Spend is depleted',
      metric: formatINR(metrics.safeToSpend),
      detail: `Your current balance (${formatINR(metrics.currentBalance)}) is fully committed to unpaid essentials (${formatINR(metrics.unpaidEssentials)}) and reserved savings (${formatINR(metrics.reservedSavings)}).`,
    });
  } else if (
    survival.estimatedDays != null &&
    metrics.daysUntilAllowance != null &&
    survival.estimatedDays < metrics.daysUntilAllowance
  ) {
    insights.push({
      id: 'survival_shortfall',
      type: 'buffer',
      severity: 'warning',
      title: 'Balance may run out before next allowance',
      metric: `${survival.estimatedDays}d vs ${metrics.daysUntilAllowance}d`,
      detail: `At ${formatINR(survival.avgDailySpend)}/day, your balance lasts ~${survival.estimatedDays} days, while your next allowance arrives in ${metrics.daysUntilAllowance} days.`,
    });
  } else if (metrics.currentBalance > 0 && metrics.safeToSpend < bufferThreshold) {
    insights.push({
      id: 'buffer_tight',
      type: 'buffer',
      severity: 'warning',
      title: 'Discretionary buffer is tight',
      metric: formatINR(metrics.safeToSpend),
      detail: `Only ${formatINR(metrics.safeToSpend)} remains after protecting ${formatINR(metrics.unpaidEssentials)} in essentials and ${formatINR(metrics.reservedSavings)} in savings.`,
    });
  }

  return insights;
}

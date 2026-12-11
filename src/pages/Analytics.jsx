import { Flame, Repeat, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { CategoryBarChart, WeeklyTrendChart } from '../components/ExpenseChart.jsx';
import InsightCard from '../components/InsightCard.jsx';
import { useSpendSense } from '../context/SpendSenseContext.jsx';
import { formatDisplayDate } from '../utils/dates.js';
import { formatINR, round2 } from '../utils/validation.js';

export default function Analytics() {
  const { categoryBreakdown, weeklyTrend, repeatedSmallSpends, topExpenses, insights, metrics } =
    useSpendSense();
  const [reducePerWeek, setReducePerWeek] = useState(2);

  const mostFrequentCat = categoryBreakdown.slice().sort((a, b) => b.count - a.count)[0];
  const highestSpendCat = categoryBreakdown[0];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE7E0] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#252923]">
            Analytics & Insights
          </h1>
          <p className="mt-1 text-sm text-[#777970]">
            Category distribution, weekly spending velocity, and recurring small-purchase patterns.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="rounded-lg border border-[#EAE7E0] bg-white px-3.5 py-2">
            <span className="text-[#777970]">Total Spent: </span>
            <span className="tabular-nums font-semibold text-[#252923]">
              {formatINR(metrics.totalExpenses)}
            </span>
          </div>
          {highestSpendCat && (
            <div className="rounded-lg border border-[#EAE7E0] bg-white px-3.5 py-2">
              <span className="text-[#777970]">Top Category: </span>
              <span className="font-semibold text-[#315C4C]">{highestSpendCat.category}</span>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-medium text-[#252923]">Category-wise Expenses</h2>
              <p className="mt-0.5 text-[13px] text-[#5C5F56]">Total spending per category</p>
            </div>
            {mostFrequentCat && (
              <span className="rounded-md bg-[#315C4C]/10 px-2.5 py-1 text-[11px] font-medium text-[#315C4C]">
                Most frequent: {mostFrequentCat.category} ({mostFrequentCat.count}x)
              </span>
            )}
          </div>
          <CategoryBarChart data={categoryBreakdown} />
        </div>

        <div className="surface-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-medium text-[#252923]">Weekly Spending Trend</h2>
              <p className="mt-0.5 text-[13px] text-[#5C5F56]">Rolling 7-day expense buckets</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5C5F56]">
              <TrendingUp className="h-4 w-4 text-[#315C4C]" strokeWidth={1.75} /> 4-week window
            </span>
          </div>
          <WeeklyTrendChart data={weeklyTrend} />
        </div>
      </div>

      {/* Category Table + Top 5 Expenses */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-6 space-y-4">
          <h2 className="text-[17px] font-medium text-[#252923]">Category Breakdown</h2>
          {categoryBreakdown.length === 0 ? (
            <p className="text-[13px] text-[#5C5F56]">No expenses recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#EAE7E0] text-xs text-[#5C5F56]">
                  <tr>
                    <th className="pb-2.5 font-medium">Category</th>
                    <th className="pb-2.5 text-right font-medium">Txns</th>
                    <th className="pb-2.5 text-right font-medium">Avg</th>
                    <th className="pb-2.5 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE7E0]/80">
                  {categoryBreakdown.map((c) => (
                    <tr key={c.category}>
                      <td className="py-3 text-[#252923]">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: c.color }}
                          />
                          {c.category}
                        </span>
                      </td>
                      <td className="py-3 text-right tabular-nums text-[#777970]">{c.count}</td>
                      <td className="py-3 text-right tabular-nums text-[#777970]">
                        {formatINR(c.average)}
                      </td>
                      <td className="py-3 text-right tabular-nums font-semibold text-[#252923]">
                        {formatINR(c.total)}{' '}
                        <span className="font-normal text-[#777970]">({c.percentage}%)</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#C28B45]" strokeWidth={1.75} />
            <h2 className="text-[17px] font-medium text-[#252923]">Top 5 Expenses</h2>
          </div>
          {topExpenses.length === 0 ? (
            <p className="text-[13px] text-[#5C5F56]">No expenses recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#EAE7E0]/80">
              {topExpenses.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-3 text-[13px]">
                  <div>
                    <p className="font-medium text-[#252923]">{t.description}</p>
                    <p className="mt-0.5 text-[12px] text-[#5C5F56]">
                      {formatDisplayDate(t.date)} · {t.category}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[#252923]">
                    {formatINR(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Repeated Small Purchases */}
      <section className="rounded-xl border border-[#EAE7E0] bg-[#F5F2EC]/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Repeat className="h-4 w-4 text-[#315C4C]" strokeWidth={1.75} />
            <div>
              <h2 className="text-[17px] font-medium text-[#252923]">
                Repeated Small Purchases (≤ ₹150)
              </h2>
              <p className="text-[13px] text-[#5C5F56]">
                Grouped by normalized item name with annualised impact (illustrative).
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-[#EAE7E0] bg-white px-3 py-1.5 text-xs text-[#777970]">
            <span>Illustrative: reduce by</span>
            <input
              type="number"
              min="0"
              max="14"
              value={reducePerWeek}
              onChange={(e) => setReducePerWeek(Math.max(0, Number(e.target.value) || 0))}
              className="w-12 rounded-md border border-[#EAE7E0] bg-[#F8F5EF] px-2 py-0.5 text-center tabular-nums font-medium text-[#252923] focus:border-[#315C4C] focus:outline-none"
            />
            <span>/ week</span>
          </label>
        </div>

        {repeatedSmallSpends.length === 0 ? (
          <p className="text-xs text-[#777970]">
            No repeated small purchases (2+ times under ₹150) detected yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {repeatedSmallSpends.map((item) => {
              const weeklySaved = round2(reducePerWeek * item.avgAmount);
              const yearlySaved = round2(weeklySaved * 52);
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#EAE7E0] bg-white p-4 space-y-2 shadow-[0_1px_2px_rgba(37,41,35,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#252923]">{item.label}</span>
                    <span className="rounded-md bg-[#315C4C]/10 px-2 py-0.5 text-[11px] font-medium text-[#315C4C]">
                      {item.count}x
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-[#777970]">Recorded total</span>
                    <span className="tabular-nums font-semibold text-[#252923]">
                      {formatINR(item.total)}{' '}
                      <span className="font-normal text-[#777970]">
                        (~{formatINR(item.avgAmount)} avg)
                      </span>
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-[#777970]">Annualised pace</span>
                    <span className="tabular-nums font-medium text-[#C28B45]">
                      {formatINR(item.annualisedTotal)} / yr
                    </span>
                  </div>
                  {reducePerWeek > 0 && (
                    <p className="border-t border-[#EAE7E0] pt-2 text-[11px] text-[#438568]">
                      Cutting {reducePerWeek}/wk saves ~{formatINR(weeklySaved)}/wk (
                      {formatINR(yearlySaved)}/yr, illustrative).
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Evidence-Based Insights (Open Section) */}
      <section className="space-y-3">
        <h2 className="text-[17px] font-medium text-[#252923]">Evidence-Based Insights</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {insights.map((ins) => (
            <InsightCard key={ins.id} insight={ins} />
          ))}
        </div>
      </section>
    </div>
  );
}

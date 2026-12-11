import { Check, Pencil, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSpendSense } from '../context/SpendSenseContext.jsx';
import { CATEGORIES, CATEGORY_COLORS } from '../utils/categorisation.js';
import { formatDisplayDate } from '../utils/dates.js';
import { formatINR, parseAmount } from '../utils/validation.js';

export default function TransactionTable({ limit = null, hideTitle = false }) {
  const { transactions, updateTransaction, deleteTransaction } = useSpendSense();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = transactions
      .filter((t) => {
        if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (dateFilter && t.date !== dateFilter) return false;
        if (q && !t.description.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));

    return limit ? list.slice(0, limit) : list;
  }, [transactions, search, categoryFilter, typeFilter, dateFilter, limit]);

  const startEdit = (t) => {
    setEditingId(t.id);
    setDraft({
      description: t.description,
      amount: String(t.amount),
      category: t.category,
      date: t.date,
      type: t.type,
      isOneOff: Boolean(t.isOneOff),
    });
  };

  const saveEdit = (id) => {
    const amt = parseAmount(draft.amount);
    if (!Number.isFinite(amt) || amt <= 0 || !draft.description?.trim() || !draft.date) return;
    updateTransaction(id, {
      description: draft.description.trim(),
      amount: amt,
      category: draft.category,
      date: draft.date,
      type: draft.type,
      isOneOff: draft.type === 'expense' ? Boolean(draft.isOneOff) : false,
    });
    setEditingId(null);
  };

  return (
    <div className="surface-card p-6 space-y-4">
      {(!hideTitle || !limit) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!hideTitle && (
            <h3 className="text-[17px] font-medium text-[#252923]">
              {limit ? 'Recent Transactions' : `Transaction History (${filtered.length})`}
            </h3>
          )}

          {!limit && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#777970]" />
                <input
                  type="text"
                  placeholder="Search description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8.5 rounded-lg border border-[#EAE7E0] bg-white py-1.5 pl-8 pr-3 text-xs text-[#252923] placeholder-[#777970]/70 focus:border-[#315C4C] focus:outline-none"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-8.5 rounded-lg border border-[#EAE7E0] bg-white px-2.5 text-xs text-[#252923] focus:border-[#315C4C] focus:outline-none"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-8.5 rounded-lg border border-[#EAE7E0] bg-white px-2.5 text-xs text-[#252923] focus:border-[#315C4C] focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="expense">Expenses</option>
                <option value="income">Income</option>
              </select>

              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by date"
                className="h-8.5 rounded-lg border border-[#EAE7E0] bg-white px-2.5 text-xs text-[#252923] focus:border-[#315C4C] focus:outline-none"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="h-8.5 rounded-lg border border-[#EAE7E0] bg-[#F5F2EC] px-2.5 text-xs text-[#777970] hover:text-[#252923]"
                >
                  Clear date
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#EAE7E0] bg-[#F8F5EF]/60 py-8 text-center text-xs text-[#777970]">
          No transactions match your current filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#EAE7E0] text-xs text-[#5C5F56]">
              <tr>
                <th className="pb-3 pr-3 font-medium">Date</th>
                <th className="pb-3 pr-3 font-medium">Description</th>
                <th className="pb-3 pr-3 font-medium">Category</th>
                <th className="pb-3 pr-3 text-right font-medium">Amount</th>
                {!limit && <th className="pb-3 text-right font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE7E0]/80">
              {filtered.map((t) => {
                const isEditing = editingId === t.id;
                const dotColor = CATEGORY_COLORS[t.category] || CATEGORY_COLORS.Other;

                if (isEditing) {
                  return (
                    <tr key={t.id} className="bg-[#F8F5EF]">
                      <td className="py-2.5 pr-2">
                        <input
                          type="date"
                          value={draft.date}
                          onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                          className="rounded-md border border-[#EAE7E0] bg-white px-2 py-1 text-xs text-[#252923]"
                        />
                      </td>
                      <td className="py-2.5 pr-2 space-y-1">
                        <input
                          type="text"
                          value={draft.description}
                          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                          className="w-full rounded-md border border-[#EAE7E0] bg-white px-2 py-1 text-xs text-[#252923]"
                        />
                        {draft.type === 'expense' && (
                          <label className="flex items-center gap-1.5 text-[11px] text-[#777970]">
                            <input
                              type="checkbox"
                              checked={draft.isOneOff}
                              onChange={(e) => setDraft({ ...draft, isOneOff: e.target.checked })}
                            />
                            One-off
                          </label>
                        )}
                      </td>
                      <td className="py-2.5 pr-2">
                        <select
                          value={draft.category}
                          onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                          className="rounded-md border border-[#EAE7E0] bg-white px-2 py-1 text-xs text-[#252923]"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 pr-2 text-right">
                        <input
                          type="number"
                          step="0.01"
                          value={draft.amount}
                          onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
                          className="w-24 rounded-md border border-[#EAE7E0] bg-white px-2 py-1 text-right text-xs text-[#252923]"
                        />
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => saveEdit(t.id)}
                          className="mr-1 rounded-md p-1.5 text-[#438568] hover:bg-[#438568]/10"
                          title="Save"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-md p-1.5 text-[#777970] hover:bg-[#EAE7E0]/60"
                          title="Cancel"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={t.id} className="hover:bg-[#F8F5EF]/60 transition-colors">
                    <td className="py-3 pr-3 whitespace-nowrap text-[#5C5F56]">
                      {formatDisplayDate(t.date)}
                    </td>
                    <td className="py-3 pr-3 text-[#252923]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium">{t.description}</span>
                        {t.source === 'csv' && (
                          <span className="rounded bg-[#F5F2EC] px-1.5 py-0.5 text-[10px] font-medium text-[#777970]">
                            CSV
                          </span>
                        )}
                        {t.source === 'pdf' && (
                          <span className="rounded bg-[#315C4C]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#315C4C]">
                            PDF
                          </span>
                        )}
                        {t.isOneOff && (
                          <span className="rounded bg-[#C28B45]/12 px-1.5 py-0.5 text-[10px] font-medium text-[#C28B45]">
                            One-off
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#EAE7E0] bg-[#F8F5EF] px-2 py-0.5 text-[11px] text-[#252923]">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                        {t.category}
                      </span>
                    </td>
                    <td
                      className={`py-3 pr-3 text-right tabular-nums font-medium whitespace-nowrap ${
                        t.type === 'income' ? 'text-[#438568]' : 'text-[#252923]'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}
                      {formatINR(t.amount)}
                    </td>
                    {!limit && (
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startEdit(t)}
                          className="mr-1 rounded-md p-1.5 text-[#777970] hover:bg-[#F5F2EC] hover:text-[#315C4C]"
                          title="Edit transaction"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTransaction(t.id)}
                          className="rounded-md p-1.5 text-[#777970] hover:bg-[#C46F68]/10 hover:text-[#C46F68]"
                          title="Delete transaction"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

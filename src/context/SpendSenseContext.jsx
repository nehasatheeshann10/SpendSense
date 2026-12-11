import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createDemoBudget, createDemoTransactions } from '../data/sampleData.js';
import {
  calculateAllowanceSurvival,
  calculateCategoryBreakdown,
  calculateRepeatedSmallSpends,
  calculateSummaryMetrics,
  calculateWeeklyTrend,
  getTopExpenses,
} from '../utils/calculations.js';
import { todayYMD } from '../utils/dates.js';
import { generateInsights } from '../utils/insights.js';
import { round2 } from '../utils/validation.js';

export const TRANSACTIONS_STORAGE_KEY = 'spendsense_transactions_v1';
export const BUDGET_STORAGE_KEY = 'spendsense_budget_v1';

const SpendSenseContext = createContext(null);

function loadFromStorage(key, fallbackFactory) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallbackFactory();
    const parsed = JSON.parse(raw);
    return parsed ?? fallbackFactory();
  } catch {
    return fallbackFactory();
  }
}

function makeId(prefix = 'txn') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function SpendSenseProvider({ children }) {
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage(TRANSACTIONS_STORAGE_KEY, () => createDemoTransactions())
  );
  const [budget, setBudget] = useState(() =>
    loadFromStorage(BUDGET_STORAGE_KEY, () => createDemoBudget())
  );
  const [manualDailyEstimate, setManualDailyEstimate] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budget));
    } catch {
      // Ignore storage quota errors
    }
  }, [budget]);

  const today = todayYMD();

  const metrics = useMemo(
    () => calculateSummaryMetrics(transactions, budget, today),
    [transactions, budget, today]
  );

  const survival = useMemo(
    () =>
      calculateAllowanceSurvival(
        transactions,
        metrics.currentBalance,
        today,
        14,
        manualDailyEstimate
      ),
    [transactions, metrics.currentBalance, today, manualDailyEstimate]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions),
    [transactions]
  );

  const weeklyTrend = useMemo(
    () => calculateWeeklyTrend(transactions, today, 4),
    [transactions, today]
  );

  const repeatedSmallSpends = useMemo(
    () => calculateRepeatedSmallSpends(transactions, 150, 2),
    [transactions]
  );

  const topExpenses = useMemo(() => getTopExpenses(transactions, 5), [transactions]);

  const insights = useMemo(
    () => generateInsights(transactions, budget, metrics, survival, today),
    [transactions, budget, metrics, survival, today]
  );

  const addTransaction = (txnInput) => {
    const newTxn = {
      id: makeId('txn'),
      amount: round2(txnInput.amount),
      type: txnInput.type === 'income' ? 'income' : 'expense',
      category: txnInput.category || 'Other',
      description: String(txnInput.description || '').trim(),
      date: txnInput.date || today,
      source: txnInput.source === 'csv' ? 'csv' : 'manual',
      isOneOff: Boolean(txnInput.isOneOff),
    };
    setTransactions((prev) => [newTxn, ...prev]);
    return newTxn;
  };

  const importTransactions = (rows, applyToBalance = false) => {
    if (!rows || rows.length === 0) return;
    const asOfDate = budget.asOfDate || '1970-01-01';

    let netAfterAsOf = 0;
    let netBeforeAsOf = 0;

    const prepared = rows.map((r) => {
      const signed = r.type === 'income' ? round2(r.amount) : -round2(r.amount);
      if (r.date >= asOfDate) netAfterAsOf += signed;
      else netBeforeAsOf += signed;

      return {
        id: makeId(r.source === 'pdf' ? 'pdf' : 'csv'),
        amount: round2(r.amount),
        type: r.type === 'income' ? 'income' : 'expense',
        category: r.category || 'Other',
        description: String(r.description || '').trim(),
        date: r.date,
        source: r.source === 'pdf' ? 'pdf' : 'csv',
        isOneOff: Boolean(r.isOneOff),
      };
    });

    setTransactions((prev) => [...prepared, ...prev]);

    // Preserve derived balance invariant:
    // - applyToBalance = false => keep currentBalance unchanged by offsetting startingBalance
    // - applyToBalance = true  => include pre-asOfDate rows in startingBalance as well
    if (!applyToBalance && netAfterAsOf !== 0) {
      setBudget((prev) => ({
        ...prev,
        startingBalance: round2((Number(prev.startingBalance) || 0) - netAfterAsOf),
      }));
    } else if (applyToBalance && netBeforeAsOf !== 0) {
      setBudget((prev) => ({
        ...prev,
        startingBalance: round2((Number(prev.startingBalance) || 0) + netBeforeAsOf),
      }));
    }
  };

  const updateTransaction = (id, updates) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              amount: updates.amount !== undefined ? round2(updates.amount) : t.amount,
            }
          : t
      )
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const updateBudget = (partial) => {
    setBudget((prev) => ({ ...prev, ...partial }));
  };

  const addEssential = (name, amount) => {
    const trimmed = String(name || '').trim();
    const num = round2(amount);
    if (!trimmed || num <= 0) return;
    setBudget((prev) => ({
      ...prev,
      essentials: [
        ...(prev.essentials || []),
        { id: makeId('ess'), name: trimmed, amount: num, isPaid: false },
      ],
    }));
  };

  const toggleEssentialPaid = (id) => {
    setBudget((prev) => ({
      ...prev,
      essentials: (prev.essentials || []).map((e) =>
        e.id === id ? { ...e, isPaid: !e.isPaid } : e
      ),
    }));
  };

  const updateEssential = (id, updates) => {
    setBudget((prev) => ({
      ...prev,
      essentials: (prev.essentials || []).map((e) =>
        e.id === id
          ? {
              ...e,
              ...updates,
              amount: updates.amount !== undefined ? round2(updates.amount) : e.amount,
            }
          : e
      ),
    }));
  };

  const deleteEssential = (id) => {
    setBudget((prev) => ({
      ...prev,
      essentials: (prev.essentials || []).filter((e) => e.id !== id),
    }));
  };

  const resetToDemoData = () => {
    setTransactions(createDemoTransactions(todayYMD()));
    setBudget(createDemoBudget(todayYMD()));
    setManualDailyEstimate('');
  };

  const clearAllData = () => {
    setTransactions([]);
    setBudget({
      monthlyAllowance: 0,
      startingBalance: 0,
      asOfDate: todayYMD(),
      nextAllowanceDate: '',
      essentials: [],
      reservedSavings: 0,
      weeklyBudgetTarget: 0,
    });
    setManualDailyEstimate('');
  };

  const value = {
    transactions,
    budget,
    today,
    metrics,
    survival,
    categoryBreakdown,
    weeklyTrend,
    repeatedSmallSpends,
    topExpenses,
    insights,
    manualDailyEstimate,
    setManualDailyEstimate,
    addTransaction,
    importTransactions,
    updateTransaction,
    deleteTransaction,
    updateBudget,
    addEssential,
    toggleEssentialPaid,
    updateEssential,
    deleteEssential,
    resetToDemoData,
    clearAllData,
  };

  return <SpendSenseContext.Provider value={value}>{children}</SpendSenseContext.Provider>;
}

export function useSpendSense() {
  const ctx = useContext(SpendSenseContext);
  if (!ctx) throw new Error('useSpendSense must be used inside SpendSenseProvider');
  return ctx;
}

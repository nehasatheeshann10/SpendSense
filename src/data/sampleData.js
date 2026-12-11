import { addDays, todayYMD } from '../utils/dates.js';

export function createDemoBudget(today = todayYMD()) {
  return {
    monthlyAllowance: 5500,
    startingBalance: 5490,
    asOfDate: addDays(today, -14),
    nextAllowanceDate: addDays(today, 12),
    essentials: [
      { id: 'ess_1', name: 'Travel & Bus Pass', amount: 600, isPaid: false },
      { id: 'ess_2', name: 'Mess / Essential Food', amount: 900, isPaid: false },
    ],
    reservedSavings: 500,
    weeklyBudgetTarget: 900,
  };
}

export function createDemoTransactions(today = todayYMD()) {
  const rows = [
    { offset: -14, amount: 45, type: 'expense', category: 'Food', description: 'Cutting chai & biscuit', isOneOff: false },
    { offset: -13, amount: 80, type: 'expense', category: 'Food', description: 'College canteen lunch', isOneOff: false },
    { offset: -12, amount: 40, type: 'expense', category: 'Travel', description: 'Bus fare to campus', isOneOff: false },
    { offset: -12, amount: 30, type: 'expense', category: 'Food', description: 'Evening tea', isOneOff: false },
    { offset: -11, amount: 120, type: 'expense', category: 'Education', description: 'Lab record notebook', isOneOff: false },
    { offset: -10, amount: 50, type: 'expense', category: 'Food', description: 'Samosa & snacks', isOneOff: false },
    { offset: -9, amount: 80, type: 'expense', category: 'Food', description: 'College lunch', isOneOff: false },
    { offset: -9, amount: 35, type: 'expense', category: 'Food', description: 'Chai break', isOneOff: false },
    { offset: -8, amount: 90, type: 'expense', category: 'Travel', description: 'Auto fare', isOneOff: false },
    { offset: -7, amount: 220, type: 'expense', category: 'Entertainment', description: 'Weekend movie ticket', isOneOff: false },
    { offset: -6, amount: 40, type: 'expense', category: 'Travel', description: 'Bus fare', isOneOff: false },
    { offset: -6, amount: 30, type: 'expense', category: 'Food', description: 'Tea stall', isOneOff: false },
    { offset: -5, amount: 85, type: 'expense', category: 'Food', description: 'Canteen lunch', isOneOff: false },
    { offset: -4, amount: 60, type: 'expense', category: 'Education', description: 'Xerox & printouts', isOneOff: false },
    { offset: -4, amount: 45, type: 'expense', category: 'Food', description: 'Evening snacks', isOneOff: false },
    { offset: -3, amount: 80, type: 'expense', category: 'Food', description: 'College lunch', isOneOff: false },
    { offset: -3, amount: 30, type: 'expense', category: 'Food', description: 'Chai', isOneOff: false },
    { offset: -2, amount: 140, type: 'expense', category: 'Shopping', description: 'Phone cable & accessories', isOneOff: false },
    { offset: -1, amount: 90, type: 'expense', category: 'Travel', description: 'Auto fare', isOneOff: false },
    { offset: -1, amount: 40, type: 'expense', category: 'Food', description: 'Evening tea', isOneOff: false },
    { offset: 0, amount: 60, type: 'expense', category: 'Food', description: 'Morning coffee & puff', isOneOff: false },
  ];

  // Total expenses = 1,470 -> Derived Balance = 5,470 - 1,470 = ₹4,000
  // Safe-to-Spend = 4,000 - 1,500 (unpaid essentials) - 500 (savings) = ₹2,000
  return rows.map((r, index) => ({
    id: `demo_${index + 1}`,
    amount: r.amount,
    type: r.type,
    category: r.category,
    description: r.description,
    date: addDays(today, r.offset),
    source: 'manual',
    isOneOff: r.isOneOff,
  }));
}

export function generateSampleCSVContent(today = todayYMD()) {
  const sampleRows = [
    ['date', 'description', 'amount', 'type', 'category'],
    [addDays(today, -6), 'Library book fine', '50', 'expense', 'Education'],
    [addDays(today, -5), 'Metro card recharge', '150', 'expense', 'Travel'],
    [addDays(today, -3), 'Tutoring stipend', '500', 'income', 'Allowance'],
    [addDays(today, -2), 'Bakery snacks', '65', 'expense', 'Food'],
    [addDays(today, -1), 'Spotify student plan', '59', 'expense', 'Entertainment'],
    [today, 'College canteen lunch', '80', 'expense', 'Food'],
  ];
  return sampleRows.map((r) => r.join(',')).join('\n');
}

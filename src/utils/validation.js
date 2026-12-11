import { CATEGORIES, suggestCategory } from './categorisation.js';
import { isValidYMD } from './dates.js';

export function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatINR(value, showDecimals = false) {
  const num = round2(value);
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 2,
  });
  return num < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function parseAmount(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? round2(raw) : NaN;
  if (raw == null) return NaN;
  const cleaned = String(raw).replace(/[₹,\s]/g, '');
  if (!cleaned) return NaN;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? round2(parsed) : NaN;
}

export function validateTransactionInput(input) {
  const errors = {};
  const amount = parseAmount(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Enter a valid positive amount.';
  }

  const type = input.type === 'income' ? 'income' : input.type === 'expense' ? 'expense' : null;
  if (!type) {
    errors.type = 'Select expense or income.';
  }

  const date = typeof input.date === 'string' ? input.date.trim() : '';
  if (!isValidYMD(date)) {
    errors.date = 'Enter a valid date (YYYY-MM-DD).';
  }

  const description = typeof input.description === 'string' ? input.description.trim() : '';
  if (!description) {
    errors.description = 'Enter a short description.';
  }

  let category = typeof input.category === 'string' ? input.category.trim() : '';
  if (!CATEGORIES.includes(category)) {
    category = suggestCategory(description, type || 'expense');
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      amount,
      type: type || 'expense',
      date,
      description,
      category,
      isOneOff: Boolean(input.isOneOff),
      source: input.source === 'csv' ? 'csv' : 'manual',
    },
  };
}

import Papa from 'papaparse';
import { CATEGORIES, suggestCategory } from './categorisation.js';
import { daysBetween, parseCsvDate } from './dates.js';
import { parseAmount } from './validation.js';

function normalizeHeader(h) {
  return String(h || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

function findMatchingCategory(rawCat, description, type) {
  if (!rawCat) return suggestCategory(description, type);
  const cleaned = String(rawCat).trim().toLowerCase();
  const exact = CATEGORIES.find((c) => c.toLowerCase() === cleaned);
  if (exact) return exact;
  return suggestCategory(description, type);
}

/**
 * Parses and validates CSV text or File against existing transactions.
 * Cross-source duplicate check: flags rows matching existing non-csv transactions
 * on exact amount and date within ±1 day.
 */
export function parseTransactionsCSV(input, existingTransactions = []) {
  return new Promise((resolve) => {
    Papa.parse(input, {
      header: true,
      skipEmptyLines: true,
      transformHeader: normalizeHeader,
      complete: (results) => {
        if (!results.data || results.data.length === 0) {
          resolve({
            error: 'The CSV file is empty or contains no data rows.',
            rows: [],
            invalidRows: [],
          });
          return;
        }

        const fields = results.meta?.fields || [];
        const hasDate = fields.includes('date');
        const hasAmount = fields.includes('amount');
        const hasDescription = fields.includes('description') || fields.includes('desc') || fields.includes('note');

        if (!hasDate || !hasAmount || !hasDescription) {
          resolve({
            error: 'Missing required columns. Expected headers: date, description, amount (optional: type, category).',
            rows: [],
            invalidRows: [],
          });
          return;
        }

        const rows = [];
        const invalidRows = [];

        results.data.forEach((rawRow, idx) => {
          const rowNumber = idx + 2; // 1-indexed + header row
          const rawDate = rawRow.date;
          const rawDesc = rawRow.description ?? rawRow.desc ?? rawRow.note ?? '';
          const rawAmount = rawRow.amount;
          const rawType = String(rawRow.type || 'expense').trim().toLowerCase();
          const rawCat = rawRow.category;

          const parsedDate = parseCsvDate(rawDate);
          const parsedAmount = parseAmount(rawAmount);
          const description = String(rawDesc).trim();

          const reasons = [];
          if (!parsedDate) reasons.push(`Invalid date "${rawDate || ''}" (use YYYY-MM-DD or DD/MM/YYYY)`);
          if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            reasons.push(`Invalid or non-positive amount "${rawAmount || ''}"`);
          }
          if (!description) reasons.push('Missing description');
          if (rawType && rawType !== 'expense' && rawType !== 'income') {
            reasons.push(`Unknown type "${rawType}" (use expense or income)`);
          }

          if (reasons.length > 0) {
            invalidRows.push({
              rowNumber,
              raw: rawRow,
              reason: reasons.join('; '),
            });
            return;
          }

          const type = rawType === 'income' ? 'income' : 'expense';
          const category = findMatchingCategory(rawCat, description, type);

          const possibleDuplicate = existingTransactions.find(
            (ex) =>
              ex.source !== 'csv' &&
              ex.source !== 'pdf' &&
              Number(ex.amount) === parsedAmount &&
              Math.abs(daysBetween(parsedDate, ex.date)) <= 1
          );

          rows.push({
            tempId: `csv_${rowNumber}_${Date.now()}`,
            rowNumber,
            date: parsedDate,
            description,
            amount: parsedAmount,
            type,
            category,
            isOneOff: false,
            source: 'csv',
            isDuplicate: Boolean(possibleDuplicate),
            duplicateNote: possibleDuplicate
              ? `Matches manual "${possibleDuplicate.description}" on ${possibleDuplicate.date}`
              : null,
            selected: !possibleDuplicate,
          });
        });

        resolve({
          error: null,
          rows,
          invalidRows,
        });
      },
      error: (err) => {
        resolve({
          error: `Could not read CSV file: ${err.message}`,
          rows: [],
          invalidRows: [],
        });
      },
    });
  });
}

import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { suggestCategory } from './categorisation.js';
import { daysBetween, isValidYMD, parseCsvDate } from './dates.js';
import { parseAmount } from './validation.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const MONTH_MAP = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12',
};

function parseStatementDate(token) {
  const standard = parseCsvDate(token);
  if (standard) return standard;

  const textMonth = /^(\d{1,2})[\s-]([A-Za-z]{3})[\s-](\d{2,4})$/.exec(String(token || '').trim());
  if (textMonth) {
    const day = String(Number(textMonth[1])).padStart(2, '0');
    const month = MONTH_MAP[textMonth[2].toLowerCase()];
    let year = textMonth[3];
    if (year.length === 2) year = `20${year}`;
    if (month) {
      const candidate = `${year}-${month}-${day}`;
      return isValidYMD(candidate) ? candidate : null;
    }
  }
  return null;
}

function groupPageItemsIntoLines(items) {
  const rows = [];
  for (const item of items) {
    const text = String(item.str || '').trim();
    if (!text) continue;
    const x = item.transform?.[4] ?? 0;
    const y = item.transform?.[5] ?? 0;

    let row = rows.find((r) => Math.abs(r.y - y) <= 3.5);
    if (!row) {
      row = { y, chunks: [] };
      rows.push(row);
    }
    row.chunks.push({ x, text });
  }

  rows.sort((a, b) => b.y - a.y);
  return rows.map((r) =>
    r.chunks
      .sort((a, b) => a.x - b.x)
      .map((c) => c.text)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function extractTransactionFromLine(line) {
  const datePattern =
    /(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{1,2}[\s-][A-Za-z]{3}[\s-]\d{2,4})/;
  const dateMatch = datePattern.exec(line);
  if (!dateMatch) return null;

  const parsedDate = parseStatementDate(dateMatch[1]);
  if (!parsedDate) return null;

  const rest = line.slice(dateMatch.index + dateMatch[0].length).trim();
  if (!rest) return null;

  // Match currency/numeric amounts (e.g. 1,250.00 or 450)
  const amountMatches = [...rest.matchAll(/(?:₹|Rs\.?\s*)?([+-]?\d[\d,]*(?:\.\d{1,2})?)/g)];
  const numericCandidates = amountMatches
    .map((m) => ({
      raw: m[0],
      value: parseAmount(m[1]),
      index: m.index,
    }))
    .filter((m) => Number.isFinite(m.value) && m.value > 0);

  if (numericCandidates.length === 0) return null;

  // Bank statements often list [Withdrawal/Deposit, Running Balance] at the end of a line.
  // If there are 2+ numbers at the tail, the first of the tail pair is typically the txn amount.
  const txnAmountObj =
    numericCandidates.length >= 2
      ? numericCandidates[numericCandidates.length - 2]
      : numericCandidates[0];

  const isCredit = /\b(cr|credit|deposit|received|salary|allowance|refund)\b/i.test(rest) ||
    txnAmountObj.raw.trim().startsWith('+');
  const isDebit = /\b(dr|debit|withdrawal|paid|upi|pos|atm)\b/i.test(rest);
  const type = isCredit && !isDebit ? 'income' : 'expense';

  let description = rest.slice(0, txnAmountObj.index).trim();
  description = description
    .replace(/\b(cr|dr|credit|debit)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!description || description.length < 2) {
    description = 'Bank Statement Entry';
  }

  return {
    date: parsedDate,
    description,
    amount: Math.abs(txnAmountObj.value),
    type,
  };
}

/**
 * Extracts transaction rows from a PDF bank statement client-side using pdfjs-dist.
 */
export async function parseTransactionsPDF(file, existingTransactions = []) {
  try {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

    const allLines = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const lines = groupPageItemsIntoLines(content.items || []);
      allLines.push(...lines);
    }

    const rows = [];
    const invalidRows = [];

    allLines.forEach((line, idx) => {
      const parsed = extractTransactionFromLine(line);
      if (!parsed) return;

      const rowNumber = idx + 1;
      const category = suggestCategory(parsed.description, parsed.type);
      const possibleDuplicate = existingTransactions.find(
        (ex) =>
          ex.source !== 'csv' &&
          ex.source !== 'pdf' &&
          Number(ex.amount) === parsed.amount &&
          Math.abs(daysBetween(parsed.date, ex.date)) <= 1
      );

      rows.push({
        tempId: `pdf_${rowNumber}_${Date.now()}`,
        rowNumber,
        date: parsed.date,
        description: parsed.description,
        amount: parsed.amount,
        type: parsed.type,
        category,
        isOneOff: false,
        source: 'pdf',
        isDuplicate: Boolean(possibleDuplicate),
        duplicateNote: possibleDuplicate
          ? `Matches manual "${possibleDuplicate.description}" on ${possibleDuplicate.date}`
          : null,
        selected: !possibleDuplicate,
      });
    });

    if (rows.length === 0) {
      return {
        error:
          'No transaction rows could be detected in this PDF. Ensure it is a text-based bank statement (not a scanned image) or export as CSV.',
        rows: [],
        invalidRows: [],
      };
    }

    return {
      error: null,
      rows,
      invalidRows,
    };
  } catch (err) {
    return {
      error: `Could not read PDF file: ${err?.message || 'Unknown error'}`,
      rows: [],
      invalidRows: [],
    };
  }
}

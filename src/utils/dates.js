/**
 * IST-safe local YYYY-MM-DD date utilities.
 * Never uses Date#toISOString() for local dates so UTC+5:30 never shifts days.
 */

const pad2 = (n) => String(n).padStart(2, '0');

export function formatLocalYMD(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayYMD() {
  return formatLocalYMD(new Date());
}

export function isValidYMD(str) {
  if (typeof str !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function addDays(ymd, deltaDays) {
  if (!isValidYMD(ymd)) return ymd;
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return formatLocalYMD(dt);
}

export function daysBetween(startYMD, endYMD) {
  if (!isValidYMD(startYMD) || !isValidYMD(endYMD)) return 0;
  const [y1, m1, d1] = startYMD.split('-').map(Number);
  const [y2, m2, d2] = endYMD.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86400000);
}

/**
 * Parses CSV dates in YYYY-MM-DD, DD/MM/YYYY, or DD-MM-YYYY format.
 * Ambiguous slash/dash dates are treated as DD/MM/YYYY (Indian convention).
 */
export function parseCsvDate(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;

  if (isValidYMD(s)) return s;

  const dmy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/.exec(s);
  if (dmy) {
    const d = pad2(Number(dmy[1]));
    const m = pad2(Number(dmy[2]));
    const y = dmy[3];
    const candidate = `${y}-${m}-${d}`;
    return isValidYMD(candidate) ? candidate : null;
  }

  return null;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDisplayDate(ymd, includeYear = false) {
  if (!isValidYMD(ymd)) return ymd || '';
  const [y, m, d] = ymd.split('-').map(Number);
  const base = `${d} ${MONTHS_SHORT[m - 1]}`;
  return includeYear ? `${base} ${y}` : base;
}

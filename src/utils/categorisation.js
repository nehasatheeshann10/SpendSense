export const CATEGORIES = [
  'Food',
  'Travel',
  'Education',
  'Shopping',
  'Entertainment',
  'Allowance',
  'Other',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Education',
  'Shopping',
  'Entertainment',
  'Other',
];

export const CATEGORY_COLORS = {
  Food: '#315C4C',
  Travel: '#628B7A',
  Education: '#83A58B',
  Shopping: '#C28B45',
  Entertainment: '#C46F68',
  Allowance: '#438568',
  Other: '#777970',
};

const CATEGORY_KEYWORDS = {
  Food: ['canteen', 'lunch', 'dinner', 'breakfast', 'snack', 'samosa', 'tea', 'chai', 'coffee', 'mess', 'tiffin', 'restaurant', 'cafe', 'biryani', 'pizza', 'burger', 'juice', 'food', 'zomato', 'swiggy'],
  Travel: ['bus', 'train', 'metro', 'auto', 'rickshaw', 'petrol', 'fuel', 'cab', 'uber', 'ola', 'rapido', 'fare', 'ticket', 'commute'],
  Education: ['book', 'notebook', 'stationery', 'pen', 'xerox', 'print', 'photocopy', 'lab', 'course', 'exam', 'tuition', 'library'],
  Shopping: ['clothes', 'shoes', 'accessories', 'shirt', 'jeans', 'amazon', 'flipkart', 'myntra', 'bag', 'charger', 'earphones'],
  Entertainment: ['movie', 'cinema', 'game', 'subscription', 'spotify', 'netflix', 'youtube', 'outing', 'concert', 'bowling'],
  Allowance: ['allowance', 'stipend', 'pocket money', 'scholarship', 'parents', 'refund', 'freelance'],
};

export function suggestCategory(description = '', type = 'expense') {
  const text = String(description).toLowerCase().trim();
  if (text) {
    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
      if (keywords.some((kw) => text.includes(kw))) {
        return category;
      }
    }
  }
  return type === 'income' ? 'Allowance' : 'Other';
}

const SMALL_SPEND_GROUPS = [
  { label: 'Tea / Chai', keywords: ['tea', 'chai', 'cutting'] },
  { label: 'Coffee', keywords: ['coffee', 'cold coffee', 'espresso'] },
  { label: 'Snacks & Canteen', keywords: ['snack', 'samosa', 'puff', 'biscuit', 'chips', 'maggi', 'bakery'] },
  { label: 'Auto / Rickshaw', keywords: ['auto', 'rickshaw', 'share auto'] },
  { label: 'Bus / Metro', keywords: ['bus', 'metro'] },
  { label: 'Print / Xerox', keywords: ['xerox', 'print', 'photocopy'] },
  { label: 'College Lunch', keywords: ['lunch', 'canteen', 'mess'] },
];

export function normalizeSmallSpendLabel(description = '') {
  const raw = String(description).trim();
  const lower = raw.toLowerCase();
  for (const group of SMALL_SPEND_GROUPS) {
    if (group.keywords.some((kw) => lower.includes(kw))) {
      return group.label;
    }
  }
  if (!raw) return 'Misc Small Spend';
  return raw.replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

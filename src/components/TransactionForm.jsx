import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSpendSense } from '../context/SpendSenseContext.jsx';
import { CATEGORIES, suggestCategory } from '../utils/categorisation.js';
import { todayYMD } from '../utils/dates.js';
import { validateTransactionInput } from '../utils/validation.js';

export default function TransactionForm() {
  const { addTransaction } = useSpendSense();
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Food');
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [date, setDate] = useState(() => todayYMD());
  const [isOneOff, setIsOneOff] = useState(false);
  const [errors, setErrors] = useState({});
  const [savedFlash, setSavedFlash] = useState(false);

  const handleDescriptionChange = (val) => {
    setDescription(val);
    if (!categoryTouched) {
      setCategory(suggestCategory(val, type));
    }
  };

  const handleTypeChange = (nextType) => {
    setType(nextType);
    if (!categoryTouched) {
      setCategory(suggestCategory(description, nextType));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = validateTransactionInput({
      amount,
      type,
      category,
      description,
      date,
      isOneOff: type === 'expense' ? isOneOff : false,
      source: 'manual',
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    addTransaction(result.normalized);
    setAmount('');
    setDescription('');
    setIsOneOff(false);
    setCategoryTouched(false);
    setCategory(suggestCategory('', type));
    setErrors({});
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  };

  return (
    <form onSubmit={handleSubmit} className="surface-card p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[17px] font-medium text-[#252923]">Manual Entry</h3>
          <p className="mt-0.5 text-[13px] text-[#5C5F56]">
            Log a single expense or allowance credit
          </p>
        </div>
        {savedFlash && (
          <span className="inline-flex items-center gap-1 rounded-md bg-[#438568]/10 px-2.5 py-1 text-xs font-medium text-[#438568]">
            <Check className="h-3.5 w-3.5" /> Added
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#F5F2EC] p-1">
        <button
          type="button"
          onClick={() => handleTypeChange('expense')}
          className={`h-8 rounded-md text-xs font-medium transition-colors ${
            type === 'expense'
              ? 'bg-white text-[#252923] shadow-[0_1px_2px_rgba(37,41,35,0.06)]'
              : 'text-[#777970] hover:text-[#252923]'
          }`}
        >
          Expense
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange('income')}
          className={`h-8 rounded-md text-xs font-medium transition-colors ${
            type === 'income'
              ? 'bg-white text-[#315C4C] shadow-[0_1px_2px_rgba(37,41,35,0.06)]'
              : 'text-[#777970] hover:text-[#252923]'
          }`}
        >
          Income / Allowance
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#777970]">Amount (₹)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="e.g. 120"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 tabular-nums text-sm text-[#252923] placeholder-[#777970]/60 focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
          />
          {errors.amount && <p className="mt-1 text-xs text-[#C46F68]">{errors.amount}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#777970]">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
          />
          {errors.date && <p className="mt-1 text-xs text-[#C46F68]">{errors.date}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#777970]">Description</label>
          <input
            type="text"
            placeholder="e.g. College canteen lunch"
            value={description}
            onChange={(e) => handleDescriptionChange(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 text-sm text-[#252923] placeholder-[#777970]/60 focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-[#C46F68]">{errors.description}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#777970]">Category</label>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setCategoryTouched(true);
            }}
            className="h-9 w-full rounded-lg border border-[#EAE7E0] bg-white px-3 text-sm text-[#252923] focus:border-[#315C4C] focus:outline-none focus:ring-1 focus:ring-[#315C4C]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {type === 'expense' && (
        <label className="flex items-center gap-2 text-[13px] text-[#5C5F56] cursor-pointer">
          <input
            type="checkbox"
            checked={isOneOff}
            onChange={(e) => setIsOneOff(e.target.checked)}
            className="h-4 w-4 rounded border-[#EAE7E0] text-[#315C4C] focus:ring-[#315C4C]"
          />
          <span>One-off large expense (exclude from 14-day daily average spend)</span>
        </label>
      )}

      <button
        type="submit"
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#315C4C] px-4 text-xs font-medium text-white hover:bg-[#274B3E] transition-colors"
      >
        <Plus className="h-4 w-4" />
        Add {type === 'income' ? 'Income' : 'Expense'}
      </button>
    </form>
  );
}

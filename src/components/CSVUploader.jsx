import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Upload,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useSpendSense } from '../context/SpendSenseContext.jsx';
import { generateSampleCSVContent } from '../data/sampleData.js';
import { CATEGORIES } from '../utils/categorisation.js';
import { parseTransactionsCSV } from '../utils/csvParser.js';
import { parseTransactionsPDF } from '../utils/pdfParser.js';
import { formatINR } from '../utils/validation.js';

export default function CSVUploader() {
  const { transactions, importTransactions } = useSpendSense();
  const [importMode, setImportMode] = useState('csv'); // 'csv' | 'pdf'
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [previewRows, setPreviewRows] = useState([]);
  const [invalidRows, setInvalidRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [applyToBalance, setApplyToBalance] = useState(false);
  const [importedCount, setImportedCount] = useState(null);

  const resetPreview = () => {
    setParseError('');
    setPreviewRows([]);
    setInvalidRows([]);
    setFileName('');
  };

  const handleModeSwitch = (nextMode) => {
    setImportMode(nextMode);
    setImportedCount(null);
    resetPreview();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportedCount(null);
    const lowerName = file.name.toLowerCase();
    const isPdf = lowerName.endsWith('.pdf') || file.type === 'application/pdf';
    const isCsv = lowerName.endsWith('.csv') || file.type === 'text/csv';

    if (importMode === 'csv' && !isCsv) {
      if (isPdf) {
        setImportMode('pdf');
      } else {
        setParseError('Invalid file type. Please select a .csv or .pdf file.');
        setPreviewRows([]);
        setInvalidRows([]);
        return;
      }
    }

    if (importMode === 'pdf' && !isPdf) {
      if (isCsv) {
        setImportMode('csv');
      } else {
        setParseError('Invalid file type. Please select a .pdf or .csv file.');
        setPreviewRows([]);
        setInvalidRows([]);
        return;
      }
    }

    setFileName(file.name);
    setIsParsing(true);
    const result = isPdf
      ? await parseTransactionsPDF(file, transactions)
      : await parseTransactionsCSV(file, transactions);
    setIsParsing(false);

    if (result.error) {
      setParseError(result.error);
      setPreviewRows([]);
      setInvalidRows([]);
      return;
    }

    setParseError('');
    setPreviewRows(result.rows);
    setInvalidRows(result.invalidRows);
  };

  const handleDownloadSample = () => {
    const csv = generateSampleCSVContent();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleRow = (tempId) => {
    setPreviewRows((prev) =>
      prev.map((r) => (r.tempId === tempId ? { ...r, selected: !r.selected } : r))
    );
  };

  const changeRowCategory = (tempId, nextCategory) => {
    setPreviewRows((prev) =>
      prev.map((r) => (r.tempId === tempId ? { ...r, category: nextCategory } : r))
    );
  };

  const selectedRows = previewRows.filter((r) => r.selected);

  const handleConfirmImport = () => {
    if (selectedRows.length === 0) return;
    importTransactions(selectedRows, applyToBalance);
    setImportedCount(selectedRows.length);
    setPreviewRows([]);
    setInvalidRows([]);
    setFileName('');
    setApplyToBalance(false);
  };

  return (
    <div className="surface-card p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-medium text-[#252923]">Statement Import</h3>
          <p className="mt-0.5 text-[13px] text-[#5C5F56]">
            {importMode === 'csv'
              ? 'Upload a CSV with date, description, and amount columns.'
              : 'Upload a text-based PDF bank statement to extract transactions.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {importMode === 'csv' && (
            <button
              type="button"
              onClick={handleDownloadSample}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#EAE7E0] bg-white px-3 text-xs font-medium text-[#252923] hover:bg-[#F5F2EC] transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-[#777970]" />
              Sample CSV
            </button>
          )}
        </div>
      </div>

      {/* Mode Selector: CSV vs PDF */}
      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#F5F2EC] p-1">
        <button
          type="button"
          onClick={() => handleModeSwitch('csv')}
          className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors ${
            importMode === 'csv'
              ? 'bg-white text-[#252923] shadow-[0_1px_2px_rgba(37,41,35,0.06)]'
              : 'text-[#777970] hover:text-[#252923]'
          }`}
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          CSV Statement
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch('pdf')}
          className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors ${
            importMode === 'pdf'
              ? 'bg-white text-[#252923] shadow-[0_1px_2px_rgba(37,41,35,0.06)]'
              : 'text-[#777970] hover:text-[#252923]'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          PDF Bank Statement
        </button>
      </div>

      {/* Clean Dashed Upload Zone */}
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#EAE7E0] bg-[#F8F5EF]/70 px-4 py-6 text-center hover:border-[#315C4C] hover:bg-[#F5F2EC]/70 transition-colors">
        <Upload className="h-5 w-5 text-[#315C4C]" strokeWidth={1.75} />
        <span className="mt-2 text-[13px] font-medium text-[#252923]">
          {isParsing
            ? 'Reading statement...'
            : fileName
              ? fileName
              : importMode === 'pdf'
                ? 'Choose a PDF bank statement to preview'
                : 'Choose a CSV file to preview'}
        </span>
        <span className="mt-1 text-[12px] text-[#5C5F56]">
          {importMode === 'pdf'
            ? 'Processed locally in your browser · Detects dates, amounts & duplicates'
            : 'Validates dates (DD/MM/YYYY or YYYY-MM-DD), amounts & duplicates'}
        </span>
        <input
          type="file"
          accept={importMode === 'pdf' ? '.pdf,application/pdf' : '.csv,text/csv'}
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {parseError && (
        <div className="flex items-start gap-2 rounded-lg border border-[#C46F68]/30 bg-[#C46F68]/10 p-3 text-xs text-[#C46F68]">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{parseError}</span>
        </div>
      )}

      {importedCount != null && (
        <div className="flex items-center gap-2 rounded-lg border border-[#438568]/30 bg-[#438568]/10 p-3 text-xs text-[#438568]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Imported {importedCount} transaction{importedCount > 1 ? 's' : ''} into your ledger.
          </span>
        </div>
      )}

      {invalidRows.length > 0 && (
        <div className="rounded-lg border border-[#C28B45]/30 bg-[#C28B45]/10 p-3 text-xs text-[#252923] space-y-1.5">
          <div className="flex items-center gap-1.5 font-medium text-[#C28B45]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{invalidRows.length} invalid row(s) skipped:</span>
          </div>
          <ul className="max-h-28 overflow-y-auto space-y-1 pl-5 list-disc text-[#777970]">
            {invalidRows.map((ir) => (
              <li key={ir.rowNumber}>
                Row {ir.rowNumber}: {ir.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {previewRows.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#777970]">
            <span className="font-medium text-[#252923]">
              Preview ({selectedRows.length} of {previewRows.length} selected)
            </span>
            {previewRows.some((r) => r.isDuplicate) && (
              <span className="text-[#C28B45]">
                Possible duplicates are unchecked by default
              </span>
            )}
          </div>

          <div className="max-h-60 overflow-auto rounded-lg border border-[#EAE7E0]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 border-b border-[#EAE7E0] bg-[#F5F2EC] text-[#777970]">
                <tr>
                  <th className="p-2.5 font-medium">Import</th>
                  <th className="p-2.5 font-medium">Date</th>
                  <th className="p-2.5 font-medium">Description</th>
                  <th className="p-2.5 font-medium">Category</th>
                  <th className="p-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE7E0] bg-white">
                {previewRows.map((row) => (
                  <tr key={row.tempId} className={row.isDuplicate ? 'bg-[#C28B45]/5' : ''}>
                    <td className="p-2.5">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        onChange={() => toggleRow(row.tempId)}
                        className="h-4 w-4 rounded border-[#EAE7E0] text-[#315C4C] focus:ring-[#315C4C]"
                      />
                    </td>
                    <td className="p-2.5 whitespace-nowrap text-[#777970]">{row.date}</td>
                    <td className="p-2.5 text-[#252923]">
                      <div>{row.description}</div>
                      {row.duplicateNote && (
                        <div className="mt-0.5 text-[11px] text-[#C28B45]">
                          Duplicate warning: {row.duplicateNote}
                        </div>
                      )}
                    </td>
                    <td className="p-2.5">
                      <select
                        value={row.category}
                        onChange={(e) => changeRowCategory(row.tempId, e.target.value)}
                        className="rounded-md border border-[#EAE7E0] bg-white px-2 py-1 text-xs text-[#252923] focus:border-[#315C4C] focus:outline-none"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td
                      className={`p-2.5 text-right tabular-nums font-medium whitespace-nowrap ${
                        row.type === 'income' ? 'text-[#438568]' : 'text-[#252923]'
                      }`}
                    >
                      {row.type === 'income' ? '+' : '-'}
                      {formatINR(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <label className="flex items-start gap-2 rounded-lg border border-[#EAE7E0] bg-[#F8F5EF] p-3 text-xs text-[#252923] cursor-pointer">
            <input
              type="checkbox"
              checked={applyToBalance}
              onChange={(e) => setApplyToBalance(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#EAE7E0] text-[#315C4C] focus:ring-[#315C4C]"
            />
            <span>
              Apply imported net amount to current balance{' '}
              <span className="text-[#777970]">
                (leave unchecked for historical statements already reflected in your balance)
              </span>
            </span>
          </label>

          <button
            type="button"
            disabled={selectedRows.length === 0}
            onClick={handleConfirmImport}
            className="h-10 w-full rounded-lg bg-[#315C4C] px-4 text-xs font-medium text-white hover:bg-[#274B3E] disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            Import {selectedRows.length} Selected Transaction
            {selectedRows.length === 1 ? '' : 's'}
          </button>
        </div>
      )}
    </div>
  );
}

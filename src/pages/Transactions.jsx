import CSVUploader from '../components/CSVUploader.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import TransactionTable from '../components/TransactionTable.jsx';

export default function Transactions() {
  return (
    <div className="space-y-8">
      <div className="border-b border-[#EAE7E0] pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#252923]">Transactions</h1>
        <p className="mt-1 text-sm text-[#777970]">
          Add manual entries, import CSV or PDF bank statements, and manage your transaction history.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <TransactionForm />
        <CSVUploader />
      </div>

      <TransactionTable />
    </div>
  );
}

import { getRecentRecords } from "@/lib/get-recent-records";
import ExpenseHistoryList from "./ExpenseHistoryList";
import type { Record } from "@/types/Record";
export function RecordHistoryView({
  records,
  error = false,
}: {
  records: Record[];
  error?: boolean;
}) {
  return (
    <section id="expense-history" className="tracker-panel tracker-history">
      <header className="tracker-panel-heading">
        <div>
          <h2>Recent transactions</h2>
          <p>Your latest 10 expense records, ready to review.</p>
        </div>
        {!!records.length && (
          <span className="tracker-count">{records.length} records</span>
        )}
      </header>
      {error ? (
        <p className="tracker-notice tracker-notice-error" role="status">
          Your records couldn’t load. Please refresh to try again.
        </p>
      ) : !records.length ? (
        <div className="tracker-empty">
          <h3>No expenses recorded yet.</h3>
          <p>Your records will appear here once you add an expense.</p>
          <a href="#add-expense" className="tracker-text-link">
            Add your first expense
          </a>
        </div>
      ) : (
        <ExpenseHistoryList records={records} />
      )}
    </section>
  );
}
export default async function RecordHistory() {
  const { records, error } = await getRecentRecords();
  return <RecordHistoryView records={records || []} error={!!error} />;
}

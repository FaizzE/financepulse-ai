import { getRecentRecords } from "@/lib/get-recent-records";
import BarChart from "./BarChart";
export function RecordChartView({
  records,
  error = false,
}: {
  records: { date: string; amount: number; category: string }[];
  error?: boolean;
}) {
  return (
    <section id="spending-chart" className="tracker-panel tracker-chart">
      <header className="tracker-panel-heading">
        <div>
          <h2>Spending activity</h2>
          <p>Daily totals · recent expense records</p>
        </div>
        {!!records.length && (
          <span className="tracker-count">{records.length} records</span>
        )}
      </header>
      {error ? (
        <div className="tracker-empty" role="status">
          <h3>Your chart couldn’t load</h3>
          <p>Please refresh to try again.</p>
        </div>
      ) : !records.length ? (
        <div className="tracker-empty">
          <h3>Your first expense starts the picture.</h3>
          <p>Add an expense to see your spending here.</p>
        </div>
      ) : (
        <BarChart records={records} />
      )}
    </section>
  );
}
export default async function RecordChart() {
  const { records, error } = await getRecentRecords();
  return (
    <RecordChartView
      records={(records || []).map((r) => ({ ...r, date: String(r.date) }))}
      error={!!error}
    />
  );
}

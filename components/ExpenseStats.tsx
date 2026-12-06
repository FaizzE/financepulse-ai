import getUserRecord from "@/app/actions/getUserRecord";
import getBestWorstExpense from "@/app/actions/getBestWorstExpense";
const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
export function ExpenseStatsView({
  total,
  count,
  highest,
  lowest,
  error = false,
}: {
  total: number;
  count: number;
  highest: number;
  lowest: number;
  error?: boolean;
}) {
  const metrics: {
    label: string;
    value: string;
    note: string;
  }[] = [
    {
      label: "Total expenses",
      value: money(total),
      note: "All recorded expenses",
    },
    {
      label: "Average expense",
      value: money(total / (count > 0 ? count : 1)),
      note: "Excludes zero-value records",
    },
    {
      label: "Largest expense",
      value: count ? money(highest) : "—",
      note: "Your highest single expense",
    },
    {
      label: "Smallest expense",
      value: count ? money(lowest) : "—",
      note: "Your lowest single expense",
    },
  ];
  return (
    <section className="tracker-stats" aria-label="Expense statistics">
      {error ? (
        <p role="status" className="tracker-notice tracker-notice-error">
          Statistics couldn’t load. Please refresh to try again.
        </p>
      ) : (
        <dl className="tracker-metrics">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <div className="tracker-metric-label">
                <dt>{metric.label}</dt>
              </div>
              <dd title={metric.value}>{metric.value}</dd>
              <p className="sr-only">{metric.note}</p>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
export default async function ExpenseStats() {
  const [summary, range] = await Promise.all([
    getUserRecord(),
    getBestWorstExpense(),
  ]);
  return (
    <ExpenseStatsView
      total={summary.record || 0}
      count={summary.daysWithRecords || 0}
      highest={range.bestExpense || 0}
      lowest={range.worstExpense || 0}
      error={!!(summary.error || range.error)}
    />
  );
}

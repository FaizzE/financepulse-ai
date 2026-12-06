import { getRecentRecords } from "@/lib/get-recent-records";
interface Expense {
  id: string;
  text: string;
  amount: number;
  date: string | number | Date;
  category: string;
}
const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
export function ExpenseHighlightsView({
  records,
  error = false,
}: {
  records: Expense[];
  error?: boolean;
}) {
  if (error)
    return (
      <div className="tracker-highlight-empty">
        <h2>Your highlights couldn’t load.</h2>
        <p>Please refresh the page to try again.</p>
      </div>
    );
  if (!records.length)
    return (
      <div className="tracker-highlight-empty">
        <h2>A fresh start.</h2>
        <p>
          Your latest purchase and largest expense will appear here as you build
          your record.
        </p>
      </div>
    );
  const latest = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )[0];
  const largest = records.reduce((a, b) => (b.amount > a.amount ? b : a));
  const total = records.reduce((sum, r) => sum + Math.round(r.amount * 100), 0);
  const share = total ? Math.round(((largest.amount * 100) / total) * 100) : 0;
  return (
    <>
      <div className="tracker-expense-highlight">
        <p className="tracker-highlight-label">LARGEST RECENT EXPENSE</p>
        <h2>{money(largest.amount)}</h2>
        <p className="tracker-highlight-description">
          {largest.text}
          <span>
            {largest.category} ·{" "}
            {new Date(largest.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </span>
        </p>
        <div className="tracker-highlight-share">
          <span>{share}% of your recent recorded spending</span>
          <div aria-hidden="true">
            <i style={{ width: Math.max(0, Math.min(100, share)) + "%" }} />
          </div>
        </div>
      </div>
      <div className="tracker-latest-expense">
        <div>
          <span>Latest expense</span>
          <strong>{latest.text}</strong>
          <small>
            {new Date(latest.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}{" "}
            · {latest.category}
          </small>
        </div>
        <strong>{money(latest.amount)}</strong>
      </div>
    </>
  );
}
export default async function ExpenseHighlights() {
  const { records, error } = await getRecentRecords();
  return <ExpenseHighlightsView records={records || []} error={!!error} />;
}

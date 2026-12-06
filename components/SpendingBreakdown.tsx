import { getRecentRecords } from "@/lib/get-recent-records";
import type { CSSProperties } from "react";
const palette: Record<string, string> = {
  Food: "#205c45",
  Transportation: "#6b9479",
  Shopping: "#9bb58d",
  Entertainment: "#3e7059",
  Bills: "#83958a",
  Healthcare: "#b2bfa8",
  Other: "#a7b0a7",
};
const money = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });
function arc(start: number, end: number) {
  const point = (angle: number) => [
    160 + 132 * Math.cos(angle),
    150 + 132 * Math.sin(angle),
  ];
  const [x1, y1] = point(start);
  const [x2, y2] = point(end);
  return (
    "M " +
    x1 +
    " " +
    y1 +
    " A 132 132 0 " +
    (end - start > Math.PI ? 1 : 0) +
    " 1 " +
    x2 +
    " " +
    y2
  );
}
export function SpendingBreakdownView({
  records,
  error = false,
}: {
  records: { category: string; amount: number }[];
  error?: boolean;
}) {
  const totals = new Map<string, number>();
  for (const record of records)
    totals.set(
      record.category,
      (totals.get(record.category) || 0) + Math.round(record.amount * 100),
    );
  const categories = [...totals].sort((a, b) => b[1] - a[1]);
  const total = categories.reduce((sum, [, value]) => sum + value, 0);
  let cursor = Math.PI;
  const segments = categories
    .filter(([, value]) => value > 0)
    .map(([name, value]) => {
      const span = (value / total) * Math.PI;
      const gap = Math.min(0.022, span / 4);
      const segment = {
        name,
        path: arc(cursor + gap, cursor + span - gap),
        color: palette[name] || palette.Other,
      };
      cursor += span;
      return segment;
    });
  return (
    <section className="tracker-panel tracker-breakdown expense-breakdown">
      <header className="tracker-panel-heading">
        <div>
          <h2>Spending by category</h2>
          <p>How your recent expenses are divided</p>
        </div>
      </header>
      {error ? (
        <p role="status" className="tracker-muted">
          Category totals couldn’t load.
        </p>
      ) : !total ? (
        <div className="tracker-empty">
          <h3>Your category mix starts here</h3>
          <p>Add an expense to see where your money goes.</p>
        </div>
      ) : (
        <>
          <div className="expense-allocation">
            <svg
              className="expense-allocation-arc"
              viewBox="0 0 320 172"
              aria-hidden="true"
            >
              <path
                d={arc(Math.PI, Math.PI * 2)}
                fill="none"
                stroke="#e5ece0"
                strokeWidth="15"
                strokeLinecap="round"
              />
              {segments.map((segment, index) => (
                <path
                  key={segment.name}
                  className="expense-allocation-segment"
                  pathLength={1}
                  style={{ "--segment-index": index } as CSSProperties}
                  d={segment.path}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="15"
                  strokeLinecap="round"
                />
              ))}
            </svg>
            <div className="expense-allocation-total">
              <strong>{money(total / 100)}</strong>
              <span>Total recorded</span>
            </div>
          </div>
          <ul className="expense-allocation-list">
            {categories.map(([name, value]) => (
              <li key={name}>
                <i
                  style={{ background: palette[name] || palette.Other }}
                  aria-hidden="true"
                />
                <span>{name}</span>
                <small>{Math.round((value / total) * 100)}%</small>
                <strong>{money(value / 100)}</strong>
              </li>
            ))}
          </ul>
          <p className="expense-allocation-note">
            Based on {records.length} recent expense records.
          </p>
        </>
      )}
    </section>
  );
}
export default async function SpendingBreakdown() {
  const { records, error } = await getRecentRecords();
  return <SpendingBreakdownView records={records || []} error={!!error} />;
}

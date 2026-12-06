"use client";
import { useState } from "react";
import type { Record } from "@/types/Record";
import RecordItem from "./RecordItem";
import Icon from "./Icon";
export default function ExpenseHistoryList({ records }: { records: Record[] }) {
  const [sort, setSort] = useState("newest");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(records.map((r) => r.category))].sort();
  const filtered = records.filter(
    (r) =>
      (!category || r.category === category) &&
      (!query.trim() ||
        (r.text + " " + r.category)
          .toLowerCase()
          .includes(query.trim().toLowerCase())),
  );
  filtered.sort((a, b) =>
    sort === "highest"
      ? b.amount - a.amount
      : sort === "lowest"
        ? a.amount - b.amount
        : sort === "oldest"
          ? new Date(a.date).getTime() - new Date(b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  function download() {
    const cell = (value: string) =>
      '"' +
      (/^\s*[=+@-]/.test(value) ? "'" + value : value).replaceAll('"', '""') +
      '"';
    const csv = [
      "Description,Category,Date,Amount (USD)",
      ...filtered.map((r) =>
        [
          r.text,
          r.category,
          new Date(r.date).toISOString().slice(0, 10),
          r.amount.toFixed(2),
        ]
          .map(cell)
          .join(","),
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "financepulse-expenses.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  const active = !!(query.trim() || category);
  return (
    <>
      <div className="tracker-history-tools">
        <div className="tracker-search">
          <Icon name="search" size={18} />
          <label htmlFor="expense-search" className="sr-only">
            Search expenses
          </label>
          <input
            id="expense-search"
            type="search"
            placeholder="Search your expenses…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="tracker-history-filters">
          <label htmlFor="expense-category-filter" className="sr-only">
            Filter expenses by category
          </label>
          <select
            id="expense-category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <label htmlFor="expense-sort" className="sr-only">
            Sort expenses
          </label>
          <select
            id="expense-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="highest">Highest amount</option>
            <option value="lowest">Lowest amount</option>
          </select>
          <button
            className="tracker-export"
            onClick={download}
            aria-label="Export displayed expenses as CSV"
          >
            <Icon name="download" size={17} />
            <span>Export</span>
          </button>
        </div>
      </div>
      <p role="status" className={active ? "tracker-filter-status" : "sr-only"}>
        {active
          ? "Showing " + filtered.length + " of " + records.length + " expenses"
          : records.length + " expenses"}
      </p>
      {filtered.length ? (
        <div className="tracker-table-wrap">
          <table className="tracker-table">
            <caption className="sr-only">
              Recent expense records in US dollars
            </caption>
            <thead>
              <tr>
                <th scope="col">Transaction</th>
                <th scope="col">Category</th>
                <th scope="col">Date</th>
                <th scope="col" className="tracker-amount-heading">
                  Amount
                </th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => (
                <RecordItem key={record.id} record={record} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tracker-no-results">
          <Icon name="search" size={24} />
          <h3>No matching expenses</h3>
          <p>Try another search or category.</p>
          <button
            onClick={() => {
              setQuery("");
              setCategory("");
            }}
            className="tracker-refresh mt-4"
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}

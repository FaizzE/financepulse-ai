"use client";
import { useState } from "react";
import type { Record } from "@/types/Record";
import deleteRecord from "@/app/actions/deleteRecord";
import Icon, { type IconName } from "./Icon";
const icons: { [key: string]: IconName } = {
  Food: "food",
  Transportation: "car",
  Shopping: "bag",
  Entertainment: "play",
  Bills: "bill",
  Healthcare: "heart",
  Other: "box",
};
export default function RecordItem({ record }: { record: Record }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await deleteRecord(record.id);
      if (result.error)
        setError("Couldn’t delete this expense. Please try again.");
    } catch {
      setError("Couldn’t delete this expense. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <tr className="tracker-record" data-category={record.category}>
      <td className="tracker-record-description">
        <span className="tracker-record-icon">
          <Icon name={icons[record.category] || "box"} size={18} />
        </span>
        <div>
          <strong>{record.text}</strong>
          {error && (
            <p role="alert" className="tracker-record-error">
              {error}
            </p>
          )}
        </div>
      </td>
      <td className="tracker-record-category">
        <span className="tracker-category">{record.category}</span>
      </td>
      <td className="tracker-record-date">
        <time dateTime={new Date(record.date).toISOString()}>
          {new Date(record.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })}
        </time>
      </td>
      <td className="tracker-record-value">
        {"$"}
        {record.amount.toFixed(2)}
      </td>
      <td className="tracker-record-action">
        <button
          onClick={remove}
          disabled={busy}
          aria-label={"Delete expense: " + record.text}
          className="tracker-delete"
        >
          <Icon name={busy ? "refresh" : "trash"} size={16} />
        </button>
      </td>
    </tr>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import addExpenseRecord from "@/app/actions/addExpenseRecord";
import { suggestCategory } from "@/app/actions/suggestCategory";
import { useExpenseDraft } from "./ExpenseDraftContext";
import Icon from "./Icon";
export default function AddNewRecord() {
  const {
    amount,
    setAmount,
    category,
    setCategory,
    description,
    setDescription,
    date,
    setDate,
  } = useExpenseDraft();
  const [today, setToday] = useState("");
  useEffect(() => {
    const d = new Date();
    const value = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
    setToday(value);
    if (!date) setDate(value); // Initialize once; the workspace retains the draft when switching views.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const formRef = useRef<HTMLFormElement>(null);
  const [saving, setSaving] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    error: boolean;
  } | null>(null);
  async function submit(data: FormData) {
    if (saving) return;
    setSaving(true);
    setNotice(null);
    data.set("amount", amount);
    data.set("category", category);
    try {
      const { error } = await addExpenseRecord(data);
      if (error) setNotice({ message: error, error: true });
      else {
        formRef.current?.reset();
        setAmount("50");
        setCategory("");
        setDescription("");
        setDate(today);
        setNotice({ message: "Expense added successfully.", error: false });
      }
    } catch {
      setNotice({
        message: "We couldn’t save this expense. Please try again.",
        error: true,
      });
    } finally {
      setSaving(false);
    }
  }
  async function suggest() {
    if (!description.trim() || suggesting) return;
    setSuggesting(true);
    setNotice(null);
    try {
      const result = await suggestCategory(description);
      if (result.error) setNotice({ message: result.error, error: true });
      else {
        setCategory(result.category);
        setNotice({
          message:
            "Suggested category: " +
            result.category +
            ". You can change it below.",
          error: false,
        });
      }
    } catch {
      setNotice({
        message:
          "Suggestions are unavailable. You can choose a category below.",
        error: true,
      });
    } finally {
      setSuggesting(false);
    }
  }
  return (
    <section id="add-expense" className="tracker-entry">
      <header className="tracker-entry-heading">
        <span className="tracker-entry-symbol">
          <Icon name="plus" size={19} />
        </span>
        <h2>Add an expense</h2>
        <p>The little things add up. Keep track.</p>
      </header>
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          void submit(new FormData(event.currentTarget));
        }}
      >
        <fieldset disabled={saving}>
          <legend className="sr-only">Expense details</legend>
          <div>
            <label htmlFor="text">Description</label>
            <input
              className="tracker-input"
              id="text"
              name="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="What did you spend on?"
            />
            <button
              type="button"
              className="tracker-suggest"
              onClick={suggest}
              disabled={suggesting || !description.trim()}
            >
              <Icon name="spark" size={16} />
              {suggesting ? "Finding a category…" : "Suggest a category"}
            </button>
          </div>
          <div className="tracker-form-pair">
            <div>
              <label htmlFor="category">Category</label>
              <select
                className="tracker-input"
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select category
                </option>
                {[
                  "Food",
                  "Transportation",
                  "Shopping",
                  "Entertainment",
                  "Bills",
                  "Healthcare",
                  "Other",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c === "Food"
                      ? "Food & dining"
                      : c === "Bills"
                        ? "Bills & utilities"
                        : c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="date">Expense date</label>
              <input
                className="tracker-input"
                type="date"
                id="date"
                name="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="amount">
              Amount <span className="tracker-label-note">USD</span>
            </label>
            <div className="tracker-amount">
              <span aria-hidden="true">$</span>
              <input
                id="amount"
                name="amount"
                type="number"
                min="0"
                max="1000"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-describedby="amount-help"
              />
            </div>
            <p id="amount-help" className="tracker-input-help">
              Up to $1,000 per expense.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving || suggesting}
            className="tracker-save"
          >
            <Icon name={saving ? "refresh" : "plus"} size={18} />
            {saving ? "Saving expense…" : "Add expense"}
          </button>
        </fieldset>
      </form>
      {notice && (
        <p
          className={
            "tracker-notice " + (notice.error ? "tracker-notice-error" : "")
          }
          role={notice.error ? "alert" : "status"}
        >
          {notice.message}
        </p>
      )}
    </section>
  );
}

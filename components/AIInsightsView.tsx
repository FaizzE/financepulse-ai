"use client";
import { useId } from "react";
import Icon from "./Icon";
export interface Insight {
  id: string;
  type: "warning" | "info" | "success" | "tip";
  title: string;
  message: string;
  action?: string;
  confidence?: number;
  availability?: "rate_limited" | "unavailable" | "not_configured";
}
export interface InsightAnswer {
  answer: string;
  loading: boolean;
}
interface Props {
  insights: Insight[];
  loading: boolean;
  failed: boolean;
  failure?: { title: string; message: string } | null;
  updated: Date | null;
  answers: Record<string, InsightAnswer>;
  expanded: Record<string, boolean>;
  onToggle: (insight: Insight) => void;
  onRefresh: () => void;
  refreshDisabled: boolean;
}
export default function AIInsightsView({
  insights,
  loading,
  failed,
  failure,
  updated,
  answers,
  expanded,
  onToggle,
  onRefresh,
  refreshDisabled,
}: Props) {
  const id = useId();
  return (
    <section
      id="ai-insights"
      className="tracker-panel tracker-insights"
      aria-busy={loading}
      aria-labelledby={id + "-heading"}
    >
      <header className="tracker-panel-heading">
        <div>
          <h2 id={id + "-heading"}>AI insights</h2>
          <p>Spending patterns, explained with practical next steps.</p>
        </div>
        <div className="tracker-insights-tools">
          {updated && !loading && !failed && (
            <span className="tracker-updated">
              Updated{" "}
              {updated.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={refreshDisabled}
            className="tracker-refresh"
          >
            <Icon name="refresh" size={15} />
            {loading ? "Analyzing…" : "Refresh insights"}
          </button>
        </div>
      </header>
      {loading ? (
        <div role="status">
          <span className="sr-only">Analyzing your expenses</span>
          <div className="tracker-loading-grid">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="tracker-loading-card"
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      ) : failed ? (
        <div role="status" className="tracker-panel tracker-empty">
          <h3>{failure?.title || "Insights are unavailable"}</h3>
          <p>
            {failure?.message ||
              "Please try refreshing in a moment. Your expense records are still available."}
          </p>
        </div>
      ) : !insights.length ? (
        <div className="tracker-panel tracker-empty">
          <h3>Give your insights a starting point.</h3>
          <p>
            Add your first expense to get a spending overview, category
            breakdown, tracking observations, and a practical next step.
          </p>
          <a href="#add-expense" className="tracker-text-link">
            Add your first expense
          </a>
        </div>
      ) : (
        <ul className="tracker-insight-grid">
          {insights.map((insight, index) => {
            const open = !!expanded[insight.id];
            const answer = answers[insight.id];
            const titleId = id + "-title-" + index;
            const panelId = id + "-detail-" + index;
            return (
              <li
                key={insight.id}
                className="tracker-insight"
                data-type={insight.type}
              >
                <div className="tracker-insight-kind">
                  <Icon
                    name={
                      insight.type === "warning"
                        ? "alert"
                        : insight.type === "success"
                          ? "check"
                          : "spark"
                    }
                    size={15}
                  />
                  {[
                    "Spending overview",
                    "Category mix",
                    "Tracking habits",
                    "Next step",
                  ][index] || "Spending insight"}
                  {insight.confidence !== undefined &&
                    insight.confidence < 0.8 && <span>Limited data</span>}
                </div>
                <h3 id={titleId}>{insight.title}</h3>
                <p className="tracker-insight-message">{insight.message}</p>
                {insight.action && (
                  <div className="tracker-insight-footer">
                    <button
                      type="button"
                      className="tracker-insight-toggle"
                      onClick={() => onToggle(insight)}
                      aria-expanded={open}
                      aria-controls={panelId}
                      aria-label={
                        (open
                          ? "Hide advice for "
                          : "Get detailed advice for ") + insight.title
                      }
                    >
                      <Icon name={open ? "close" : "plus"} size={16} />
                      {open ? "Hide detailed advice" : "Get detailed advice"}
                    </button>
                    <div
                      id={panelId}
                      className="tracker-insight-detail"
                      hidden={!open}
                      role="region"
                      aria-labelledby={titleId}
                    >
                      {open && (
                        <>
                          <h4>Suggested next step</h4>
                          <p>{insight.action}</p>
                          <div
                            className="tracker-guidance"
                            role="status"
                            aria-live="polite"
                            aria-busy={!!answer?.loading}
                          >
                            <h4>Detailed advice</h4>
                            <p>
                              {answer?.loading
                                ? "Preparing a fuller explanation…"
                                : answer?.answer}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

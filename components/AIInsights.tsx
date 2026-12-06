"use client";
import { useEffect, useRef, useState } from "react";
import { getAIInsights } from "@/app/actions/getAIInsights";
import { generateInsightAnswer } from "@/app/actions/generateInsightAnswer";
import AIInsightsView, {
  type Insight,
  type InsightAnswer,
} from "./AIInsightsView";
export default function AIInsights() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [updated, setUpdated] = useState<Date | null>(null);
  const [answers, setAnswers] = useState<Record<string, InsightAnswer>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const loadingRef = useRef(false);
  const inFlight = useRef(new Set<string>());
  async function load() {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setFailure(null);
    try {
      const result = await getAIInsights();
      const unavailable = result.find((i) => i.availability);
      if (unavailable) {
        setInsights([]);
        setFailure({ title: unavailable.title, message: unavailable.message });
      } else {
        setInsights(result);
        setUpdated(new Date());
        setAnswers({});
        setExpanded({});
      }
    } catch {
      setFailure({
        title: "Insights couldn’t load",
        message:
          "Your expense records are still available. Try refreshing insights in a moment.",
      });
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function toggle(insight: Insight) {
    if (expanded[insight.id]) {
      setExpanded((prev) => ({ ...prev, [insight.id]: false }));
      return;
    }
    setExpanded((prev) => ({ ...prev, [insight.id]: true }));
    if (answers[insight.id] || inFlight.current.has(insight.id)) return;
    inFlight.current.add(insight.id);
    setAnswers((prev) => ({
      ...prev,
      [insight.id]: { answer: "", loading: true },
    }));
    try {
      const answer = await generateInsightAnswer(
        insight.title + ": " + insight.action,
      );
      setAnswers((prev) => ({
        ...prev,
        [insight.id]: { answer, loading: false },
      }));
    } catch {
      setAnswers((prev) => ({
        ...prev,
        [insight.id]: {
          answer:
            "Detailed advice couldn’t load. Refresh insights to try again.",
          loading: false,
        },
      }));
    } finally {
      inFlight.current.delete(insight.id);
    }
  }
  return (
    <AIInsightsView
      insights={insights}
      loading={loading}
      failed={!!failure}
      failure={failure}
      updated={updated}
      answers={answers}
      expanded={expanded}
      onToggle={toggle}
      onRefresh={load}
      refreshDisabled={
        loading || Object.values(answers).some((answer) => answer.loading)
      }
    />
  );
}

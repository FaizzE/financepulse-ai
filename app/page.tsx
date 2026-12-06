import ExpenseHighlights from "@/components/ExpenseHighlights";
import AddNewRecord from "@/components/AddNewRecord";
import AIInsights from "@/components/AIInsights";
import ExpenseStats from "@/components/ExpenseStats";
import Guest from "@/components/Guest";
import RecordChart from "@/components/RecordChart";
import RecordHistory from "@/components/RecordHistory";
import SpendingBreakdown from "@/components/SpendingBreakdown";
import TrackerWorkspace from "@/components/TrackerWorkspace";
import { currentUser } from "@clerk/nextjs/server";
import { Suspense } from "react";
import "./tracker.css";
import "./tracker-charts.css";
import "./tracker-motion.css";
function Pending({ title }: { title: string }) {
  return (
    <section className="tracker-panel" role="status">
      <h2>{title}</h2>
      <p className="tracker-muted">Loading your records…</p>
      <div className="tracker-loading-bar" aria-hidden="true" />
    </section>
  );
}
export default async function HomePage() {
  const user = await currentUser();
  if (!user) return <Guest />;
  return (
    <TrackerWorkspace
      user={{
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: user.imageUrl,
        emailAddress: user.primaryEmailAddress?.emailAddress || null,
        emailVerified:
          user.primaryEmailAddress?.verification?.status === "verified",
        createdAt: user.createdAt,
        lastActiveAt: user.lastActiveAt,
        lastSignInAt: user.lastSignInAt,
      }}
      form={<AddNewRecord />}
      chart={
        <Suspense fallback={<Pending title="Spending by day" />}>
          <RecordChart />
        </Suspense>
      }
      stats={
        <Suspense fallback={<Pending title="Expense statistics" />}>
          <ExpenseStats />
        </Suspense>
      }
      breakdown={
        <Suspense fallback={<Pending title="Category breakdown" />}>
          <SpendingBreakdown />
        </Suspense>
      }
      highlights={
        <Suspense fallback={<Pending title="Expense highlights" />}>
          <ExpenseHighlights />
        </Suspense>
      }
      insights={<AIInsights />}
      history={
        <Suspense fallback={<Pending title="Expense history" />}>
          <RecordHistory />
        </Suspense>
      }
    />
  );
}

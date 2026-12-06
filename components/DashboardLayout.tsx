import Image from "next/image";
import type { ReactNode } from "react";
import Icon from "./Icon";
interface DashboardUser {
  firstName: string | null;
  imageUrl: string;
  createdAt: number;
  lastActiveAt: number | null;
}
export default function DashboardLayout({
  user,
  form,
  chart,
  stats,
  insights,
  history,
}: {
  user: DashboardUser;
  form: ReactNode;
  chart: ReactNode;
  stats: ReactNode;
  insights: ReactNode;
  history: ReactNode;
}) {
  const date = (value: number) =>
    new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  return (
    <main id="main-content" className="dashboard">
      <div className="dashboard-container">
        <header className="dashboard-page-header">
          <div className="flex min-w-0 items-center gap-3.5">
            <Image
              src={user.imageUrl}
              alt="Your profile"
              width={48}
              height={48}
              unoptimized
              className="dashboard-avatar"
            />
            <div>
              <p className="dashboard-greeting">
                Welcome back{user.firstName ? ", " + user.firstName : ""}
              </p>
              <h1>Expense Dashboard</h1>
            </div>
          </div>
          <dl className="dashboard-account">
            <div>
              <dt>Member since</dt>
              <dd>{date(user.createdAt)}</dd>
            </div>
            <div>
              <dt>Last active</dt>
              <dd>{user.lastActiveAt ? date(user.lastActiveAt) : "Today"}</dd>
            </div>
          </dl>
        </header>
        <nav aria-label="Dashboard sections" className="dashboard-navigation">
          <a href="#dashboard-overview">
            <Icon name="chart" size={17} />
            Overview
          </a>
          <a href="#add-expense">
            <Icon name="plus" size={17} />
            Add Expense
          </a>
          <a href="#ai-insights">
            <Icon name="spark" size={17} />
            AI Insights
          </a>
          <a href="#expense-history">
            <Icon name="wallet" size={17} />
            Expense History
          </a>
        </nav>
        <div id="dashboard-overview" className="dashboard-columns">
          <div className="dashboard-column">
            {form}
            {stats}
          </div>
          <div className="dashboard-column">{chart}</div>
        </div>
        <div className="dashboard-bottom">
          {insights}
          {history}
        </div>
      </div>
    </main>
  );
}

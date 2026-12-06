"use client";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import WorkspaceAccount, {
  ProfilePicture,
  useWorkspaceIdentity,
  type WorkspaceUser,
} from "./WorkspaceAccount";
import { ExpenseDraftProvider } from "./ExpenseDraftContext";
import BrandMark from "./BrandMark";
import Icon, { type IconName } from "./Icon";
import useWorkspaceNavigation, {
  prefersReducedMotion,
  type WorkspaceView as View,
} from "./useWorkspaceNavigation";
import useWorkspaceScrollMotion from "./useWorkspaceScrollMotion";
import useNavigationIndicator from "./useNavigationIndicator";
const navigation: { id: View; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "transactions", label: "Transactions", icon: "wallet" },
  { id: "insights", label: "AI insights", icon: "chart" },
];
const titles = {
  overview: "Financial overview",
  transactions: "Your transactions",
  insights: "Spending, understood.",
  account: "Your account",
};
export default function TrackerWorkspace({
  user,
  form,
  chart,
  stats,
  insights,
  history,
  breakdown,
  highlights,
}: {
  user: WorkspaceUser;
  form: ReactNode;
  chart: ReactNode;
  stats: ReactNode;
  insights: ReactNode;
  history: ReactNode;
  breakdown?: ReactNode;
  highlights?: ReactNode;
}) {
  const identity = useWorkspaceIdentity(user);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [date, setDate] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const closingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nav = useRef<HTMLElement>(null);
  const { view, activeView, isNavigating, navigate, content, heading } =
    useWorkspaceNavigation();
  const showScrollTop = useWorkspaceScrollMotion(content, view);
  useNavigationIndicator(nav, activeView, mobileOpen);
  const closeDialog = useCallback((immediate = false) => {
    const element = dialog.current;
    if (!element?.open) return;
    if (!immediate && element.dataset.closing === "true") return;
    if (closingTimer.current) clearTimeout(closingTimer.current);
    const finish = () => {
      element.close();
      delete element.dataset.closing;
      element.inert = false;
      closingTimer.current = null;
    };
    if (immediate || prefersReducedMotion()) {
      finish();
      return;
    }
    const style = getComputedStyle(element);
    element.style.setProperty("--dialog-close-opacity", style.opacity);
    element.style.setProperty("--dialog-close-transform", style.transform);
    element.dataset.closing = "true";
    element.inert = true;
    closingTimer.current = setTimeout(finish, 160);
  }, []);
  function select(next: View) {
    setMobileOpen(false);
    closeDialog(true);
    void navigate(next);
  }
  function followView(event: MouseEvent<HTMLAnchorElement>, next: View) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    select(next);
  }
  function addExpense() {
    if (closingTimer.current) clearTimeout(closingTimer.current);
    closingTimer.current = null;
    if (dialog.current) {
      delete dialog.current.dataset.closing;
      dialog.current.inert = false;
    }
    if (!dialog.current?.open) dialog.current?.showModal();
    requestAnimationFrame(() => document.getElementById("text")?.focus());
  }
  useEffect(() => {
    setMobileOpen(false);
    closeDialog(true);
  }, [view, closeDialog]);
  useEffect(() => {
    if (isNavigating) {
      setMobileOpen(false);
      closeDialog(true);
    }
  }, [isNavigating, closeDialog]);
  useEffect(
    () => () => {
      if (closingTimer.current) clearTimeout(closingTimer.current);
    },
    [],
  );
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  useEffect(() => {
    setDate(
      new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    );
    const sync = () => {
      if (window.location.hash === "#add-expense")
        requestAnimationFrame(addExpense);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return (
    <ExpenseDraftProvider>
      <main
        id="main-content"
        className="tracker"
        data-view={view}
        onClick={(event) => {
          if ((event.target as Element).closest('a[href="#add-expense"]')) {
            event.preventDefault();
            addExpense();
          }
        }}
      >
        <header className="tracker-header">
          <Link
            href="#overview"
            aria-label="FinancePulse overview"
            className="tracker-brand"
            onClick={(event) => followView(event, "overview")}
          >
            <BrandMark size={36} />
            <span>FinancePulse</span>
          </Link>
          <nav
            ref={nav}
            id="tracker-navigation"
            className={"tracker-navigation " + (mobileOpen ? "is-open" : "")}
            aria-label="Workspace navigation"
          >
            <span className="tracker-navigation-indicator" aria-hidden="true" />
            {navigation.map((item) => (
              <a
                key={item.id}
                href={"#" + item.id}
                data-view={item.id}
                onClick={(event) => followView(event, item.id)}
                aria-current={view === item.id ? "page" : undefined}
                className={activeView === item.id ? "is-active" : ""}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </a>
            ))}
          </nav>
          <div className="tracker-header-actions">
            <button
              className="tracker-profile-trigger"
              onClick={() => select("account")}
              aria-label={"Open your account, " + identity.name}
              aria-current={view === "account" ? "page" : undefined}
              title={identity.name + " · Account & security"}
            >
              <ProfilePicture
                key={identity.imageUrl}
                imageUrl={identity.imageUrl}
                name={identity.name}
                size={40}
              />
            </button>
            <button
              className="tracker-mobile-menu"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="tracker-navigation"
              aria-label={
                mobileOpen
                  ? "Close workspace navigation"
                  : "Open workspace navigation"
              }
            >
              <Icon name={mobileOpen ? "close" : "menu"} size={20} />
            </button>
          </div>
        </header>
        <div className="tracker-shell">
          <div
            key={view}
            ref={content}
            className="tracker-view-content"
            aria-busy={isNavigating}
            inert={isNavigating}
          >
            <header className="tracker-page-heading">
              <div>
                <h1 ref={heading} tabIndex={-1}>
                  {titles[view]}
                </h1>
                <p>
                  {view === "overview"
                    ? "Welcome back" +
                      (user.firstName ? ", " + user.firstName : "") +
                      ". Here’s your spending at a glance."
                    : view === "transactions"
                      ? "The details behind your everyday spending."
                      : view === "account"
                        ? "Your profile, sign-in details, and security."
                        : "Four perspectives on your records. Practical advice for what comes next."}
                </p>
              </div>
              <div className="tracker-page-actions">
                {view === "overview" && (
                  <span className="tracker-date">
                    <Icon name="calendar" size={15} />
                    {date}
                  </span>
                )}
                {view !== "account" && (
                  <button className="tracker-primary" onClick={addExpense}>
                    <Icon name="plus" size={17} />
                    Add expense
                  </button>
                )}
              </div>
            </header>
            {view === "overview" ? (
              <div className="tracker-view-body">
                {stats}
                <div className="tracker-overview-grid">
                  {chart}
                  {breakdown}
                  <div className="tracker-ledger">
                    {history}
                    <button
                      className="tracker-view-transactions"
                      onClick={() => select("transactions")}
                    >
                      Open transactions
                    </button>
                  </div>
                  <aside className="tracker-ai-briefing">
                    <div className="tracker-ai-briefing-top">
                      <span className="tracker-ai-symbol">
                        <Icon name="bill" size={20} />
                      </span>
                      <span>Expense highlights</span>
                    </div>
                    {highlights}
                    <button onClick={() => select("insights")}>
                      Explore AI insights
                      <Icon name="plus" size={17} />
                    </button>
                  </aside>
                </div>
              </div>
            ) : view === "transactions" ? (
              <div className="tracker-view-body">{history}</div>
            ) : view === "account" ? (
              <div className="tracker-view-body">
                <WorkspaceAccount user={user} />
              </div>
            ) : (
              <div className="tracker-view-body">{insights}</div>
            )}
          </div>
          <footer className="tracker-workspace-footer">
            <span>FinancePulse · Personal finance, in perspective.</span>
            <nav aria-label="Product information">
              <Link href="/about">About</Link>
              <Link href="/contact">Help & contact</Link>
            </nav>
          </footer>
        </div>
        <dialog
          ref={dialog}
          className="tracker-entry-dialog"
          aria-label="Add an expense"
          onCancel={(event) => {
            event.preventDefault();
            closeDialog();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <button
            className="tracker-dialog-close"
            aria-label="Close expense entry"
            onClick={() => closeDialog()}
          >
            <Icon name="close" />
          </button>
          {form}
        </dialog>
        {showScrollTop && (
          <button
            className="tracker-scroll-top"
            aria-label="Back to top"
            onClick={() => {
              window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion() ? "instant" : "smooth",
              });
              heading.current?.focus({ preventScroll: true });
            }}
          >
            <Icon name="chevron" size={19} />
          </button>
        )}
      </main>
    </ExpenseDraftProvider>
  );
}

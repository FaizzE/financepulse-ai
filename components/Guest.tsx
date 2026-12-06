"use client";
import { useState } from "react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import Link from "next/link";
import Icon from "./Icon";
import BrandMark from "./BrandMark";
import Reveal from "./Reveal";
import "@/app/landing.css";
const questions = [
  [
    "Do I need to connect my bank?",
    "No. Add expenses yourself without providing bank credentials. Your workspace works with the records you choose to enter.",
  ],
  [
    "What can I track?",
    "Add a description, amount, date, and category for each purchase. Review your spending chart, category breakdown, statistics, and transaction history.",
  ],
  [
    "How does AI help?",
    "AI can suggest an expense category and generate four perspectives on your recent records. Expand an insight for more detail. Suggestions can be imperfect, and you can always choose your category yourself.",
  ],
  [
    "Can I use it without AI?",
    "Yes. Recording, searching, sorting, exporting, and reviewing expenses remain available when AI suggestions are unavailable.",
  ],
];
const examples = [
  {
    label: "Lunch",
    description: "Lunch at the corner café",
    category: "Food",
    amount: "24.50",
    icon: "food" as const,
  },
  {
    label: "Commute",
    description: "Train ticket to work",
    category: "Transportation",
    amount: "12.00",
    icon: "car" as const,
  },
  {
    label: "Internet",
    description: "Monthly internet bill",
    category: "Bills",
    amount: "65.00",
    icon: "bill" as const,
  },
];
function Start({ label = "Create your account" }: { label?: string }) {
  return (
    <SignUpButton mode="modal">
      <button className="landing-primary">
        {label}
        <Icon name="plus" size={17} />
      </button>
    </SignUpButton>
  );
}
export default function Guest() {
  const [example, setExample] = useState(0);
  const active = examples[example];
  return (
    <main id="main-content" className="landing">
      <section className="landing-hero">
        <div className="landing-hero-copy hero-enter">
          <span className="landing-eyebrow">
            YOUR PERSONAL FINANCE WORKSPACE
          </span>
          <h1>
            A clearer picture
            <br />
            of <span>everyday spending.</span>
          </h1>
          <p>
            Keep your expenses in order. Understand where your money goes. Find
            useful perspective in the purchases you record.
          </p>
          <div className="landing-actions">
            <Start />
            <a href="#product" className="landing-secondary">
              Explore the workspace
            </a>
          </div>
          <div className="landing-hero-note">
            <Icon name="lock" size={15} />
            No bank connection required.
            <span>
              Already have an account?{" "}
              <SignInButton mode="modal">
                <button>Sign in</button>
              </SignInButton>
            </span>
          </div>
        </div>
        <div
          className="landing-preview hero-enter hero-delay"
          aria-label="Illustrative FinancePulse dashboard with sample expenses"
        >
          <div className="landing-preview-header">
            <span>
              <BrandMark size={24} />
              FinancePulse
            </span>
            <span className="landing-sample">Sample workspace</span>
          </div>
          <div className="landing-preview-body">
            <div className="landing-preview-title">
              <h2>Financial overview</h2>
              <span>USD</span>
            </div>
            <div className="landing-preview-metrics">
              {[
                ["$500.00", "Total expenses"],
                ["$71.43", "Average expense"],
                ["$200.00", "Largest expense"],
              ].map(([value, label]) => (
                <div key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <div className="landing-preview-grid">
              <div className="landing-preview-chart">
                <h3>Spending activity</h3>
                <span>Recent recorded expenses</span>
                <div className="landing-preview-plot">
                  <div className="landing-preview-axis">
                    <span>$200</span>
                    <span>$100</span>
                    <span>$0</span>
                  </div>
                  <div
                    className="landing-preview-bars preview-bars"
                    aria-hidden="true"
                  >
                    {[25, 100, 25, 25, 50, 25].map((height, i) => (
                      <div key={i}>
                        <span
                          style={{ height: height + "%" }}
                          className={i === 1 ? "is-peak" : ""}
                        />
                        <small>{["19", "20", "21", "23", "25", "28"][i]}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="landing-preview-highlight">
                <Icon name="bill" size={19} />
                <span>Largest expense</span>
                <strong>$200.00</strong>
                <p>Household supplies</p>
                <small>Other · Sample record</small>
              </div>
            </div>
            <div className="landing-preview-transactions">
              <h3>Recent transactions</h3>
              {[
                ["Coffee", "Food", "$50.00", "food"],
                ["Train ticket", "Transportation", "$50.00", "car"],
                ["Clothes", "Shopping", "$50.00", "bag"],
              ].map(([name, category, amount, icon]) => (
                <div key={name}>
                  <span className="landing-transaction-icon">
                    <Icon name={icon as "food" | "car" | "bag"} size={15} />
                  </span>
                  <span>{name}</span>
                  <small>{category}</small>
                  <strong>{amount}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="landing-benefits">
        {[
          "Manual tracking. No bank sync.",
          "Charts, categories & transaction history",
          "AI suggestions when you need them",
        ].map((item) => (
          <span key={item}>
            <Icon name="check" size={16} />
            {item}
          </span>
        ))}
      </div>
      <section id="product" className="landing-section">
        <Reveal>
          <div className="landing-section-heading">
            <div>
              <span className="landing-eyebrow">BUILT AROUND YOUR RECORDS</span>
              <h2>
                From a quick entry
                <br />
                to a useful overview.
              </h2>
            </div>
            <p>
              Your daily purchases belong in one clear workspace, with the
              details available when you need them.
            </p>
          </div>
        </Reveal>
        <div className="landing-product-grid">
          <Reveal className="landing-demo">
            <div className="landing-demo-heading">
              <Icon name="wallet" size={22} />
              <span>Expense entry</span>
              <small>Interactive example</small>
            </div>
            <h3>A few details. A complete record.</h3>
            <p>
              Add what you spent, when you spent it, and the category it belongs
              to.
            </p>
            <div
              className="landing-example-tabs"
              role="group"
              aria-label="Choose a sample expense"
            >
              {examples.map((item, index) => (
                <button
                  key={item.label}
                  onClick={() => setExample(index)}
                  aria-pressed={example === index}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="landing-example" key={example} aria-live="polite">
              <Icon name={active.icon} size={22} />
              <div>
                <strong>{active.description}</strong>
                <span>{active.category}</span>
              </div>
              <strong>
                {"$"}
                {active.amount}
              </strong>
            </div>
            <small className="landing-demo-note">
              Illustrative examples. Your actual records stay in your signed-in
              workspace.
            </small>
          </Reveal>
          <div className="landing-feature-list">
            {[
              [
                "chart",
                "See where your money goes",
                "Review daily spending, compare categories, and find a specific purchase with search and filters.",
              ],
              [
                "bill",
                "Keep the details close",
                "Sort your recent records, check dates and amounts, and export the displayed transactions as CSV.",
              ],
              [
                "spark",
                "Get a second perspective",
                "Explore four AI observations based on your records, with detailed advice available when you want it.",
              ],
            ].map(([icon, title, description]) => (
              <Reveal key={title} className="landing-feature">
                <span>
                  <Icon name={icon as "chart" | "bill" | "spark"} size={21} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section id="security" className="landing-security">
        <Reveal>
          <Icon name="lock" size={26} />
          <div>
            <h2>Your records. Your workspace.</h2>
            <p>
              Sign in to manage your personal expenses. No bank credentials,
              bank syncing, or automatic account connections.
            </p>
          </div>
          <Start label="Start tracking" />
        </Reveal>
      </section>
      <section id="faq" className="landing-section landing-faq">
        <Reveal>
          <span className="landing-eyebrow">BEFORE YOU GET STARTED</span>
          <h2>A few useful answers.</h2>
          <Link href="/contact">Need a hand? Get in touch.</Link>
        </Reveal>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <Icon name="plus" size={18} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="landing-closing">
        <Reveal>
          <span className="landing-eyebrow">A CLEARER EVERYDAY</span>
          <h2>
            Your next expense
            <br />
            is a good place to start.
          </h2>
          <Start />
        </Reveal>
      </section>
    </main>
  );
}

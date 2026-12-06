"use client";
import { useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import BrandMark from "./BrandMark";
export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { isSignedIn } = useUser();
  const path = usePathname();
  if (path === "/" && isSignedIn) return null;
  return (
    <footer className="border-t bg-white">
      <div className="container-app grid gap-10 py-12 md:grid-cols-[1fr_.6fr_1fr]">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight"
          >
            <BrandMark size={32} />
            FinancePulse
          </Link>
          <p className="mt-4 max-w-xs subtle">
            A little clarity for your everyday spending.
            <br />
            More space for everything else.
          </p>
        </div>
        <nav
          aria-label="Footer navigation"
          className="flex flex-col items-start gap-3 text-sm text-muted-foreground"
        >
          <Link className="hover:text-primary" href="/about">
            Our approach
          </Link>
          <Link className="hover:text-primary" href="/#product">
            The workspace
          </Link>
          <Link className="hover:text-primary" href="/#security">
            Your control
          </Link>
          <Link className="hover:text-primary" href="/contact">
            Contact
          </Link>
          <Link className="hover:text-primary" href="/#faq">
            Questions & answers
          </Link>
        </nav>
        <div>
          <h2 className="text-sm font-medium">Stay in the loop</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Product news and small steps toward financial clarity.
          </p>
          {subscribed ? (
            <p
              role="status"
              className="mt-4 rounded-xl bg-muted p-4 text-sm text-primary"
            >
              Thanks for your interest in FinancePulse.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) {
                  setSubscribed(true);
                  setEmail("");
                }
              }}
              className="mt-4"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="flex gap-2">
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="field min-w-0"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to updates"
                  className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-white transition hover:bg-[#164632]"
                >
                  <Icon name="arrow" size={18} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <div className="container-app flex flex-col justify-between gap-3 border-t py-5 text-[11px] text-muted-foreground sm:flex-row">
        <p>
          © {new Date().getFullYear()} FinancePulse AI. All rights reserved.
        </p>
        <p>Made for a more considered everyday. · By Faizul I.</p>
      </div>
    </footer>
  );
}

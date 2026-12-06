"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton,
  useUser,
} from "@clerk/nextjs";
import Icon from "./Icon";
import BrandMark from "./BrandMark";
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { isSignedIn } = useUser();
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  if (path === "/" && isSignedIn) return null;
  const links = [
    ["/", "Home"],
    ["/about", "About"],
    ["/contact", "Contact"],
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-[#f6f7f3]/95 backdrop-blur-md">
      <div className="container-app flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="FinancePulse AI home"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5"
        >
          <BrandMark />
          <span className="text-lg font-semibold tracking-tight">
            FinancePulse
          </span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className={
                path === href
                  ? "text-sm font-semibold text-primary"
                  : "text-sm text-muted-foreground transition hover:text-foreground"
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="btn-primary hidden sm:inline-flex">
                Sign in
              </button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton appearance={{ elements: { avatarBox: "w-9 h-9" } }} />
          </SignedIn>
          <button
            ref={toggle}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            className="grid size-11 place-items-center rounded-full border border-border md:hidden"
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="container-app space-y-2 border-t py-4 md:hidden"
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={path === href ? "page" : undefined}
              className="block rounded-lg px-3 py-3 text-sm hover:bg-muted"
            >
              {label}
            </Link>
          ))}
          <SignedOut>
            <SignInButton mode="modal">
              <button
                onClick={() => setOpen(false)}
                className="btn-primary w-full"
              >
                Sign in
              </button>
            </SignInButton>
          </SignedOut>
        </nav>
      )}
    </header>
  );
}

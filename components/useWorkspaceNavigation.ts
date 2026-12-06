"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export type WorkspaceView =
  "overview" | "transactions" | "insights" | "account";

function viewFromHash(hash: string): WorkspaceView {
  const value = hash.replace(/^#/, "");
  return value === "transactions" || value === "insights" || value === "account"
    ? value
    : "overview";
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function useWorkspaceNavigation() {
  const [view, setView] = useState<WorkspaceView>("overview");
  const [pending, setPending] = useState<WorkspaceView | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const current = useRef<WorkspaceView>("overview");
  const requested = useRef<WorkspaceView>("overview");
  const sequence = useRef(0);
  const exit = useRef<Animation | null>(null);
  const enter = useRef<Animation | null>(null);
  const mounted = useRef(false);
  const cancelPending = useCallback(() => {
    sequence.current++;
    // StrictMode may immediately set up this effect again for the same URL.
    requested.current = current.current;
    enter.current?.cancel();
    exit.current?.cancel();
  }, []);

  const navigate = useCallback(
    async (next: WorkspaceView, writeHistory = true) => {
      if (next === requested.current && next !== current.current) return;
      const token = ++sequence.current;
      requested.current = next;
      const node = content.current;
      const style = node ? getComputedStyle(node) : null;
      const start = {
        opacity: style?.opacity || "1",
        transform: style?.transform || "none",
      };
      exit.current?.cancel();
      enter.current?.cancel();

      if (next === current.current) {
        setPending(null);
        if (
          node &&
          !prefersReducedMotion() &&
          typeof node.animate === "function"
        ) {
          enter.current = node.animate(
            [start, { opacity: 1, transform: "translateY(0)" }],
            {
              duration: 180,
              easing: "cubic-bezier(.2,.7,.2,1)",
            },
          );
        }
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? "instant" : "smooth",
        });
        heading.current?.focus({ preventScroll: true });
        return;
      }

      setPending(next);
      if (
        node &&
        !prefersReducedMotion() &&
        typeof node.animate === "function"
      ) {
        exit.current = node.animate(
          [start, { opacity: 0, transform: "translateY(-6px)" }],
          {
            duration: 130,
            easing: "cubic-bezier(.4,0,1,1)",
            fill: "forwards",
          },
        );
        try {
          await exit.current.finished;
        } catch {
          /* A newer navigation cancels this one. */
        }
      }
      if (token !== sequence.current) return;

      if (writeHistory && window.location.hash !== "#" + next) {
        window.history.pushState(window.history.state, "", "#" + next);
      }
      current.current = next;
      setView(next);
    },
    [],
  );

  useLayoutEffect(() => {
    // The keyed view has committed; remove the old animation before entering.
    exit.current?.cancel();
    exit.current = null;
    enter.current?.cancel();
    if (mounted.current) {
      // Reset between faded views so the user never scrolls through unrelated content.
      window.scrollTo({ top: 0, behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    }
    mounted.current = true;
    if (
      content.current &&
      !prefersReducedMotion() &&
      typeof content.current.animate === "function"
    ) {
      enter.current = content.current.animate(
        [
          { opacity: 0, transform: "translateY(9px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 270, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    }
    setPending(null);
  }, [view]);

  useEffect(() => {
    setPending(null);
    const sync = () => {
      if (window.location.hash === "#add-expense") return;
      void navigate(viewFromHash(window.location.hash), false);
    };
    // Read deep links after hydration, without introducing SSR mismatches.
    if (viewFromHash(window.location.hash) !== current.current) sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopMotion = () => {
      if (media.matches) {
        enter.current?.cancel();
        exit.current?.cancel();
      }
    };
    media.addEventListener("change", stopMotion);
    return () => {
      cancelPending();
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      media.removeEventListener("change", stopMotion);
    };
  }, [navigate, cancelPending]);

  return {
    view,
    activeView: pending || view,
    isNavigating: pending !== null && pending !== view,
    navigate,
    content,
    heading,
  };
}

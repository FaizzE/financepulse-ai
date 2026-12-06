"use client";

import { useEffect, useState, type RefObject } from "react";
import type { WorkspaceView } from "./useWorkspaceNavigation";

export default function useWorkspaceScrollMotion(
  content: RefObject<HTMLDivElement | null>,
  view: WorkspaceView,
) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setShowScrollTop(window.scrollY > 480);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = content.current;
    const workspace = root?.closest(".tracker");
    if (!root || !workspace || typeof IntersectionObserver === "undefined")
      return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | null = null;
    let mutations: MutationObserver | null = null;
    let frame = 0;
    const revealAll = () => {
      observer?.disconnect();
      mutations?.disconnect();
      cancelAnimationFrame(frame);
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        el.classList.add("is-revealed");
        el.removeAttribute("data-reveal");
      });
      workspace.removeAttribute("data-motion-ready");
    };
    const setup = () => {
      revealAll();
      if (media.matches) return;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              observer?.unobserve(entry.target);
            }
        },
        { threshold: 0.05, rootMargin: "0px 0px -24px 0px" },
      );
      const seen = new WeakSet<Element>();
      const observePanels = () =>
        root
          .querySelectorAll<HTMLElement>(
            ".tracker-overview-grid > *, .tracker-insight, .tracker-account-grid > section",
          )
          .forEach((el) => {
            if (seen.has(el)) return;
            seen.add(el);
            if (
              el.getBoundingClientRect().top < window.innerHeight - 24 ||
              el.contains(document.activeElement)
            ) {
              el.classList.add("is-revealed");
              return;
            }
            el.classList.remove("is-revealed");
            el.setAttribute("data-reveal", "");
            observer?.observe(el);
          });
      observePanels();
      mutations = new MutationObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(observePanels);
      });
      mutations.observe(root, { childList: true, subtree: true });
      workspace.setAttribute("data-motion-ready", "true");
    };
    const onFocus = (event: FocusEvent) => {
      const target = (event.target as Element)?.closest("[data-reveal]");
      target?.classList.add("is-revealed");
      if (target) observer?.unobserve(target);
    };
    setup();
    root.addEventListener("focusin", onFocus);
    media.addEventListener("change", setup);
    return () => {
      revealAll();
      root.removeEventListener("focusin", onFocus);
      media.removeEventListener("change", setup);
    };
  }, [content, view]);

  return showScrollTop;
}

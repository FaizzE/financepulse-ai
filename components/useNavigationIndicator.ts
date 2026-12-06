"use client";

import { useLayoutEffect, type RefObject } from "react";
import type { WorkspaceView } from "./useWorkspaceNavigation";

export default function useNavigationIndicator(
  nav: RefObject<HTMLElement | null>,
  view: WorkspaceView,
  expanded: boolean,
) {
  useLayoutEffect(() => {
    const element = nav.current;
    if (!element) return;
    const update = () => {
      const active = element.querySelector<HTMLElement>(
        '[data-view="' + view + '"]',
      );
      if (!active || !active.offsetWidth) {
        element.removeAttribute("data-indicator-ready");
        return;
      }
      element.style.setProperty("--nav-pill-x", active.offsetLeft + "px");
      element.style.setProperty("--nav-pill-y", active.offsetTop + "px");
      element.style.setProperty("--nav-pill-width", active.offsetWidth + "px");
      element.style.setProperty(
        "--nav-pill-height",
        active.offsetHeight + "px",
      );
      element.setAttribute("data-indicator-ready", "true");
    };
    update();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(element);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [nav, view, expanded]);
}

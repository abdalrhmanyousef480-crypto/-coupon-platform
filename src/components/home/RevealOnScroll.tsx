"use client";

import { useEffect } from "react";

const STAGGER = 80;

/**
 * Plays each [data-reveal] element's entrance once, when it scrolls into view (styles: globals.css).
 * The HTML is fully visible without JavaScript; only elements still below the screen are armed,
 * so nothing on the first screen flashes and search engines always get the whole page.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = Array.from(document.querySelectorAll<HTMLElement>("main [data-reveal]"))
      .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    waiting.forEach((el) => el.setAttribute("data-state", "waiting"));

    const show = (el: Element, delay: number) => {
      observer.unobserve(el);
      (el as HTMLElement).style.setProperty("--reveal-delay", `${delay}ms`);
      el.setAttribute("data-state", "in");
      setTimeout(() => el.removeAttribute("data-state"), delay + 1400);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => show(e.target, Math.min(i, 5) * STAGGER));
    }, { rootMargin: "0px 0px -7% 0px" });
    waiting.forEach((el) => observer.observe(el));

    // Keyboard users may reach a link before scrolling to it.
    const onFocus = (e: FocusEvent) => {
      const el = (e.target as Element).closest?.('[data-state="waiting"]');
      if (el) show(el, 0);
    };
    document.addEventListener("focusin", onFocus);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
      waiting.forEach((el) => el.removeAttribute("data-state"));
    };
  }, []);

  return null;
}

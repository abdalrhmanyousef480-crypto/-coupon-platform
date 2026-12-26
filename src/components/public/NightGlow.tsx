"use client";

import { useEffect, useRef } from "react";

/**
 * Dark mode's lamp light: one soft burgundy glow behind the page (a "spotlight" / cursor-glow effect).
 * With a mouse it trails the pointer; on touch it drifts from side to side as the page scrolls.
 * Only a transform changes, the loop stops when the light has settled, and reduced motion keeps it still.
 */
export function NightGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    if (!light || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.2;
    let toX = x;
    let toY = y;
    let frame = 0;

    function step() {
      x += (toX - x) * 0.07;
      y += (toY - y) * 0.07;
      const settled = Math.abs(toX - x) < 0.5 && Math.abs(toY - y) < 0.5;
      light!.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      frame = settled ? 0 : requestAnimationFrame(step);
    }
    function moveTo(nextX: number, nextY: number) {
      toX = nextX;
      toY = nextY;
      if (!frame && document.documentElement.classList.contains("dark")) frame = requestAnimationFrame(step);
    }

    const onPointer = (e: PointerEvent) => moveTo(e.clientX, e.clientY);
    const onScroll = () => {
      const phase = window.scrollY / 420;
      moveTo(window.innerWidth * (0.5 + 0.42 * Math.sin(phase)), window.innerHeight * (0.42 - 0.22 * Math.cos(phase * 0.7)));
    };
    if (mouse) window.addEventListener("pointermove", onPointer, { passive: true });
    else window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden dark:block">
      <div ref={ref} className="night-glow" />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { ROPE_HEIGHT, ROPE_PATH } from "@/lib/rope";

/**
 * Lets the store tags hang from the rope like real swing tags: a light spring per tag,
 * nudged by page scroll, by swiping the rail and by the pointer. The loop only runs while
 * something is moving, and never when the visitor prefers reduced motion.
 */
export function TagRail({ children, count }: { children: React.ReactNode; count: number }) {
  const railRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tags = (Array.from(rail.children) as HTMLElement[]).filter((el) => !el.ariaHidden);
    const angle = tags.map(() => 0);
    const speed = tags.map(() => 0);
    let frame = 0;
    let last = 0;

    function step(now: number) {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      let moving = false;
      tags.forEach((tag, i) => {
        // Longer strings swing slower, so the tags never move as one block.
        speed[i] += (-(42 - (i % 3) * 7) * angle[i] - 1.9 * speed[i]) * dt;
        angle[i] = Math.max(-16, Math.min(16, angle[i] + speed[i] * dt));
        const still = Math.abs(angle[i]) < 0.04 && Math.abs(speed[i]) < 0.3;
        if (still) angle[i] = speed[i] = 0;
        else moving = true;
        tag.style.transform = still ? "" : `rotate(${angle[i].toFixed(2)}deg)`;
      });
      frame = moving ? requestAnimationFrame(step) : 0;
    }
    function push(i: number, force: number) {
      speed[i] = Math.max(-70, Math.min(70, speed[i] + force));
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    }

    let y = window.scrollY;
    let x = rail.scrollLeft;
    const onScroll = () => {
      const moved = window.scrollY - y;
      y = window.scrollY;
      if (rail.getBoundingClientRect().bottom > 0) tags.forEach((_, i) => push(i, moved * (i % 2 ? 0.16 : -0.12)));
    };
    const onSwipe = () => {
      const moved = rail.scrollLeft - x;
      x = rail.scrollLeft;
      tags.forEach((_, i) => push(i, moved * 0.5));
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const i = tags.findIndex((tag) => tag.contains(e.target as Node));
      if (i >= 0 && !tags[i].contains(e.relatedTarget as Node | null)) push(i, e.movementX > 0 ? -30 : 30);
    };

    tags.forEach((_, i) => push(i, i % 2 ? 26 : -32));
    window.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("scroll", onSwipe, { passive: true });
    rail.addEventListener("pointerover", onPointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      rail.removeEventListener("scroll", onSwipe);
      rail.removeEventListener("pointerover", onPointer);
    };
  }, []);

  return (
    <ul ref={railRef} className="tag-rail relative mx-auto flex max-w-container justify-between gap-4 overflow-x-auto px-5 pb-16 md:gap-7 md:overflow-visible md:pb-14">
      {/* On phones the rope is as long as the swipeable row (136px tags + 16px gaps + padding). */}
      <li aria-hidden="true" style={{ "--rope": `${count * 152 + 24}px` } as React.CSSProperties} className="pointer-events-none absolute start-0 top-0 w-[var(--rope)] md:w-full">
        <svg viewBox={`0 0 1000 ${ROPE_HEIGHT}`} preserveAspectRatio="none" fill="none" height={ROPE_HEIGHT} className="block w-full stroke-primary stroke-[3] dark:stroke-border-strong">
          <path d={ROPE_PATH} vectorEffect="non-scaling-stroke" />
        </svg>
        <Pin className="start-0 hidden md:block" />
        <Pin className="start-1/2 -ms-[7px]" />
        <Pin className="end-0 hidden md:block" />
      </li>
      {children}
    </ul>
  );
}

function Pin({ className }: { className: string }) {
  return <span className={`absolute top-px h-3.5 w-3.5 rounded-full bg-accent ${className}`} />;
}

"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { useDragScroll } from "@/hooks/use-drag-scroll";

/**
 * One-click filter strip following the WAI-ARIA tabs pattern (automatic
 * activation): Left/Right move between tabs and select them, Home/End jump
 * to the ends, and only the selected tab is in the Tab order.
 *
 * - "editor": styled as code-editor file tabs with a sliding top accent.
 * - "pill": rounded segments with a sliding highlight.
 *
 * When the tabs don't fit, the strip becomes a free-mode slider: scroll,
 * swipe or drag it with the mouse (with momentum, no snapping), and a
 * selected tab slides to the middle.
 */

export interface SegmentedTabItem {
  id: string;
  /** Visible content of the tab. */
  label: ReactNode;
  /** Accessible name; must contain the visible text (WCAG 2.5.3). */
  ariaLabel?: string;
  /** Optional count shown as a badge. */
  count?: number;
  /** Optional leading decoration, e.g. a file-type swatch. */
  icon?: ReactNode;
}

interface SegmentedTabsProps {
  items: SegmentedTabItem[];
  value: string;
  onChange: (id: string) => void;
  /** Accessible name of the tab list. */
  label: string;
  /** Prefix for tab ids, so the strip can appear twice on a page. */
  idPrefix: string;
  /** Id of the panel each tab controls. */
  panelId: (id: string) => string;
  variant?: "editor" | "pill";
  className?: string;
}

export const tabId = (idPrefix: string, id: string) => `${idPrefix}-tab-${id}`;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SegmentedTabs({
  items,
  value,
  onChange,
  label,
  idPrefix,
  panelId,
  variant = "editor",
  className,
}: SegmentedTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  // Which edges have more tabs past them (the strip scrolls on narrow screens).
  const [fade, setFade] = useState({ left: false, right: false });
  const overflows = fade.left || fade.right;
  const drag = useDragScroll(listRef, overflows);

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const left = list.scrollLeft > 1;
    const right = list.scrollLeft + list.clientWidth < list.scrollWidth - 1;
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    const active = list.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!active) return;
    setIndicator((prev) =>
      prev && prev.left === active.offsetLeft && prev.width === active.offsetWidth
        ? prev
        : { left: active.offsetLeft, width: active.offsetWidth },
    );
  }, []);

  useLayoutEffect(() => {
    measure();
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, [measure, value, items.length]);

  const select = (id: string, focus: boolean) => {
    onChange(id);
    const tab = document.getElementById(tabId(idPrefix, id));
    if (!tab) return;
    if (focus) tab.focus({ preventScroll: true });
    // Keep the tab visible inside the strip without scrolling the page.
    const list = listRef.current;
    if (list) {
      drag.stop();
      const left = tab.offsetLeft - list.clientWidth / 2 + tab.offsetWidth / 2;
      list.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = items.findIndex((item) => item.id === value);
    const moves: Record<string, number> = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(items[next].id, true);
  };

  const editor = variant === "editor";
  const mask = `linear-gradient(to right, ${fade.left ? "transparent 0, #000 2.5rem" : "#000 0"}, ${
    fade.right ? "#000 calc(100% - 2.5rem), transparent 100%" : "#000 100%"
  })`;

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      {...drag.handlers}
      className={cn(
        "relative flex overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        editor
          ? "rounded-t-lg border border-border bg-secondary/40"
          : "gap-1 rounded-full border border-border bg-secondary/40 p-1",
        // Draggable: the whole strip, tabs included, shows the grab cursor.
        overflows && "[@media(pointer:fine)]:cursor-grab [&>button]:cursor-[inherit]",
        drag.dragging && "cursor-grabbing select-none [&_*]:pointer-events-none",
        className,
      )}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {/* Sliding indicator: the active tab's background (and accent line). */}
      {indicator && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute motion-safe:transition-[left,width] motion-safe:duration-300 motion-safe:ease-out",
            editor
              ? "inset-y-0 bg-card"
              : "inset-y-1 rounded-full bg-primary shadow-sm",
          )}
          style={{ left: indicator.left, width: indicator.width }}
        >
          {editor && <span className="absolute inset-x-0 top-0 h-0.5 bg-primary" />}
        </span>
      )}

      {items.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            id={tabId(idPrefix, item.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId(item.id)}
            aria-label={item.ariaLabel}
            tabIndex={selected ? 0 : -1}
            onClick={() => select(item.id, false)}
            className={cn(
              "relative z-10 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              editor
                ? "h-11 border-r border-border/60 px-3 font-mono text-[13px]"
                : "h-9 rounded-full px-4 font-medium",
              selected
                ? editor
                  ? "text-foreground"
                  : "text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-sans font-semibold leading-none tabular-nums transition-colors duration-200",
                  selected
                    ? editor
                      ? "bg-primary/15 text-primary"
                      : "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedTabs;

"use client";

import {
  Children,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Accessible, dependency-free carousel built on native horizontal scrolling.
 *
 * - Every slide stays in the HTML (good for SEO and screen readers). Touch,
 *   trackpad and wheel scroll natively; mouse users can drag.
 * - Free mode: swipes, wheel scrolls and mouse drags stop wherever they end
 *   (a mouse drag keeps a little momentum); nothing snaps to a card.
 * - The arrows and arrow keys step one card at a time from wherever the
 *   track is: the first card aligns to the start and each later card is
 *   centered (a trailing spacer lets even the last card reach the center).
 *   Cards already visible at the start share the opening position, so every
 *   click moves.
 * - Cards cut off at either edge fade out, but only where content actually
 *   continues past that edge, so the first slide is never faded on the left.
 * - Follows the WAI-ARIA APG carousel pattern: a labelled region, slides as
 *   "slide" groups ("3 of 8"), real <button> controls, a polite status.
 * - Respects prefers-reduced-motion (instant jumps instead of smooth ones).
 */

type SlideSize = "xs" | "sm" | "md" | "lg" | "xl";

// Widths leave part of the neighbouring cards visible, which signals "there's more".
const slideSizes: Record<SlideSize, string> = {
  // Skill tiles
  xs: "basis-[42%] sm:basis-[30%] md:basis-[22%] lg:basis-[17%] xl:basis-[15%]",
  // Short link cards (references)
  sm: "basis-[78%] sm:basis-[46%] md:basis-[34%] lg:basis-[26%]",
  // Regular cards
  md: "basis-[86%] sm:basis-[62%] md:basis-[46%] lg:basis-[31.5%]",
  // Text-heavy cards
  lg: "basis-[88%] sm:basis-[70%] md:basis-[56%] lg:basis-[46%]",
  // Wide, two-column cards (work experience)
  xl: "basis-[90%] md:basis-[82%] lg:basis-[74%]",
};

interface CarouselProps {
  /** Accessible name, e.g. "Work experience". */
  label: string;
  children: ReactNode;
  size?: SlideSize;
  className?: string;
  /** Extra classes for every slide wrapper. */
  slideClassName?: string;
  /** Title block shown above the track; the controls sit on its right. */
  header?: ReactNode;
  /** Extra controls after the arrows (e.g. a "View all" button). Always shown, even when every card fits. */
  headerActions?: ReactNode;
}

// Matches the track's px-1 padding.
const EDGE = 4;
// Slack for sub-pixel rounding: with display scaling the track may stop a
// pixel or so short of a computed position.
const TOLERANCE = 2;
// Quiet time (ms) after the last scroll before the "2 / 5" counter updates,
// so it changes once when the track stops instead of ticking mid-scroll.
const SETTLE_DELAY = 200;
// Pointer travel (px) before a press becomes a drag; below it, clicks go through.
const DRAG_THRESHOLD = 6;
// Momentum after a mouse drag: velocity decay per 16ms frame, and the speed
// (px/ms) below which it stops.
const FRICTION = 0.94;
const MIN_SPEED = 0.02;
// Fastest throw (px/ms); with FRICTION it glides at most ~650px.
const MAX_SPEED = 2.5;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const nearestIndex = (stops: number[], left: number) =>
  stops.reduce((best, stop, i) => (Math.abs(stop - left) < Math.abs(stops[best] - left) ? i : best), 0);

interface Page {
  /** Scroll offset where this page is current. */
  stop: number;
  /** First and last slide index shown on this page. */
  from: number;
  to: number;
}

interface DragState {
  pointerId: number;
  startX: number;
  startLeft: number;
  moved: boolean;
  lastX: number;
  lastTime: number;
  /** Pointer velocity in px/ms (positive = moving right). */
  velocity: number;
}

export function Carousel({
  label,
  children,
  size = "md",
  className,
  slideClassName,
  header,
  headerActions,
}: CarouselProps) {
  const slides = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const momentumRef = useRef(0);
  // Where the last arrow/dot click is heading, so rapid clicks keep stepping
  // even while the previous smooth scroll is still running.
  const targetRef = useRef<number | null>(null);
  const statusId = useId();

  // One entry per stop: its scroll offset and the card it makes current.
  const [pages, setPages] = useState<Page[]>([]);
  const stops = pages.map((page) => page.stop);
  const [active, setActive] = useState(0);
  const settleTimerRef = useRef(0);
  const offsetsRef = useRef<number[]>([]);

  // Update the counter once the track has stopped moving.
  const scheduleSettle = useCallback(() => {
    window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track || dragRef.current?.moved || targetRef.current !== null) return;
      if (offsetsRef.current.length) setActive(nearestIndex(offsetsRef.current, track.scrollLeft));
    }, SETTLE_DELAY);
  }, []);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const spacer = spacerRef.current;
    const els = Array.from(track.querySelectorAll<HTMLElement>(":scope > [data-slide]"));
    if (els.length === 0) return;
    const width = track.clientWidth;

    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const last = els[els.length - 1];
    // The track is position:relative, so offsetLeft is measured inside it.
    const contentRight = last.offsetLeft + last.offsetWidth;
    // Does the content overflow on its own (without the trailing spacer)?
    const overflows = contentRight + EDGE > width + 1;

    const next: Page[] = [{ stop: 0, from: 0, to: 0 }];
    if (overflows) {
      // One stop per card: the first card aligns to the start, every other
      // card is centered. Cards already in view at the start would center at
      // (or before) 0, so they share the opening stop instead of creating
      // stops that don't move; every stop is further along than the last.
      for (let i = 1; i < els.length; i++) {
        const el = els[i];
        const stop = el.offsetLeft + el.offsetWidth / 2 - width / 2;
        if (stop > next[next.length - 1].stop + 1) next.push({ stop, from: i, to: i });
      }
    }

    // Trailing spacer so the last card can be centered. A spacer, not
    // padding: padding would shrink the percentage-based slide widths. Only
    // written when it changes, since shrinking it mid-scroll makes the browser jump.
    if (spacer) {
      const lastStop = next[next.length - 1].stop;
      // Furthest scroll position without the spacer.
      const naturalMax = contentRight + EDGE - width;
      const show = overflows && lastStop > naturalMax + 0.5;
      // Once shown, the spacer also brings one more flex gap with it.
      const needed = show ? Math.max(lastStop + width - contentRight - gap - EDGE, 0) : 0;
      const display = show ? "block" : "none";
      if (spacer.style.display !== display) spacer.style.display = display;
      if (spacer.style.width !== `${needed}px`) spacer.style.width = `${needed}px`;
    }

    setPages((prev) =>
      prev.length === next.length &&
      prev.every((page, i) => Math.abs(page.stop - next[i].stop) < 1 && page.from === next[i].from)
        ? prev
        : next,
    );
    const offsets = next.map((page) => page.stop);

    const left = track.scrollLeft;
    // Arrived (or close enough) where the last click was heading.
    const maxScroll = track.scrollWidth - width;
    if (targetRef.current !== null && Math.abs(left - targetRef.current) < TOLERANCE) targetRef.current = null;
    const position = targetRef.current ?? left;
    setCanPrev(position > TOLERANCE);
    setCanNext(position < Math.min(offsets[offsets.length - 1], maxScroll) - TOLERANCE);
    setFadeLeft(left > 2);
    setFadeRight(last.offsetLeft + last.offsetWidth - left > width + 2);
    offsetsRef.current = offsets;
    // Mid-drag or heading to an arrow/key target (the counter already shows
    // that target): leave it alone. Otherwise wait for the track to stop.
    if (dragRef.current?.moved || targetRef.current !== null) window.clearTimeout(settleTimerRef.current);
    else scheduleSettle();
  }, [scheduleSettle]);

  useEffect(() => () => window.clearTimeout(settleTimerRef.current), []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();

    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    track.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, [measure, slides.length]);

  const goTo = useCallback(
    (index: number, announce = true) => {
      const track = trackRef.current;
      if (!track || stops.length === 0) return;
      const target = Math.min(Math.max(index, 0), stops.length - 1);
      cancelAnimationFrame(momentumRef.current);
      // Clamped: the track may stop a sub-pixel short of the last stop.
      targetRef.current = Math.min(stops[target], track.scrollWidth - track.clientWidth);
      setCanPrev(stops[target] > 1);
      setCanNext(target < stops.length - 1);
      track.scrollTo({
        left: stops[target],
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
      setActive(target);
      const page = pages[target];
      if (announce && page) {
        const shown = page.from === page.to ? `${page.from + 1}` : `${page.from + 1} to ${page.to + 1}`;
        setAnnouncement(`Showing ${shown} of ${slides.length}`);
      }
    },
    [stops, pages, slides.length],
  );

  // Step from wherever the track is (or is heading), not from a remembered
  // index: in free mode the track can rest between two stops.
  const currentPosition = () => targetRef.current ?? trackRef.current?.scrollLeft ?? 0;
  const prev = () => {
    const position = currentPosition();
    let index = stops.length - 1;
    while (index >= 0 && stops[index] >= position - TOLERANCE) index--;
    if (index >= 0) goTo(index);
  };
  const next = () => {
    const position = currentPosition();
    const index = stops.findIndex((stop) => stop > position + TOLERANCE);
    if (index !== -1) goTo(index);
  };

  // Any direct scrolling by the user cancels momentum and the click target.
  const releaseControl = () => {
    cancelAnimationFrame(momentumRef.current);
    targetRef.current = null;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Only when the track itself has focus, so arrow keys inside slide
    // content (e.g. a nested image slider) keep working.
    if (event.target !== event.currentTarget) return;
    const keys: Record<string, () => void> = {
      ArrowLeft: prev,
      ArrowRight: next,
      Home: () => goTo(0),
      End: () => goTo(stops.length - 1),
    };
    const action = keys[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  // ---- Mouse drag (touch and pens already scroll natively) ----
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || stops.length < 2) return;
    const track = trackRef.current;
    if (!track) return;
    releaseControl();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: track.scrollLeft,
      moved: false,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      drag.moved = true;
      track.setPointerCapture(drag.pointerId);
      setDragging(true);
    }
    const now = performance.now();
    const elapsed = Math.max(now - drag.lastTime, 1);
    // Smoothed, so one jittery event doesn't decide the throw.
    drag.velocity = 0.8 * ((event.clientX - drag.lastX) / elapsed) + 0.2 * drag.velocity;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    track.scrollLeft = drag.startLeft - dx;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) return;

    if (track.hasPointerCapture(drag.pointerId)) track.releasePointerCapture(drag.pointerId);
    setDragging(false);
    // A drag that stops dead fires no more scroll events; settle from here.
    scheduleSettle();
    // The drag ends with a click on whatever is under the pointer; swallow it.
    suppressClickRef.current = true;
    window.setTimeout(() => (suppressClickRef.current = false), 0);

    // Free mode: stay where the drag ends, plus a little momentum. A pause
    // before letting go means no throw.
    const idle = performance.now() - drag.lastTime > 80;
    // Scroll moves opposite to the pointer; capped so a fast flick can't fling the whole list.
    let speed = idle ? 0 : Math.max(-MAX_SPEED, Math.min(MAX_SPEED, -drag.velocity));
    if (prefersReducedMotion() || Math.abs(speed) < MIN_SPEED * 5) return;

    let last = performance.now();
    const glide = (now: number) => {
      const elapsed = now - last;
      last = now;
      const before = track.scrollLeft;
      track.scrollLeft = before + speed * elapsed;
      speed *= Math.pow(FRICTION, elapsed / 16);
      const hitEdge = Math.abs(track.scrollLeft - before) < 0.5;
      if (Math.abs(speed) > MIN_SPEED && !hitEdge) momentumRef.current = requestAnimationFrame(glide);
    };
    momentumRef.current = requestAnimationFrame(glide);
  };

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const fade = `${fadeLeft ? "transparent 0, #000 var(--carousel-fade)" : "#000 0"}, ${
    fadeRight ? "#000 calc(100% - var(--carousel-fade)), transparent 100%" : "#000 100%"
  }`;

  const arrowClass =
    "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm backdrop-blur transition-smooth " +
    "hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
    "aria-disabled:pointer-events-none aria-disabled:opacity-30";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("relative", className)}
    >
      <div className="mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        {header && <div className="min-w-0 max-w-3xl">{header}</div>}
        <div
          className={cn(
            "ml-auto flex flex-wrap items-center justify-end gap-3",
            // Nothing to show: drop the wrapper so it adds no gap.
            stops.length === 1 && !headerActions && "hidden",
          )}
        >
          {/* Controls: a "2 / 5" counter, then the two arrows side by side, on the right of the title. */}
          <div
            className={cn(
              "flex min-h-11 items-center gap-3",
              // Unmeasured yet: keep the space to avoid a layout shift.
              stops.length === 0 && "invisible",
              // Everything fits: no controls needed.
              stops.length === 1 && "hidden",
            )}
          >
            {/* Position counter, e.g. "2 / 5". Screen readers get the live status below instead. */}
            <p aria-hidden="true" className="min-w-[3.5rem] text-right text-sm font-medium tabular-nums text-muted-foreground">
              <span className="text-foreground">{active + 1}</span> / {pages.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-disabled={!canPrev}
                aria-label={`Previous: ${label}`}
                className={arrowClass}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-disabled={!canNext}
                aria-label={`Next: ${label}`}
                className={arrowClass}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          {headerActions}
        </div>
      </div>

      <div
        ref={trackRef}
        tabIndex={0}
        aria-label={`${label}, use the left and right arrow keys to scroll`}
        aria-describedby={statusId}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onWheel={releaseControl}
        onTouchStart={releaseControl}
        onDragStart={(event) => event.preventDefault()}
        className={cn(
          "carousel-track relative flex gap-4 sm:gap-6 overflow-x-auto overscroll-x-contain",
          "py-4 -my-4 px-1 -mx-1 rounded-lg",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          stops.length > 1 && "[@media(pointer:fine)]:cursor-grab",
          pages.length === 1 && "justify-start",
          dragging && "cursor-grabbing select-none [&_*]:pointer-events-none",
        )}
        style={{
          maskImage: `linear-gradient(to right, ${fade})`,
          WebkitMaskImage: `linear-gradient(to right, ${fade})`,
        }}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            data-slide=""
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            className={cn(
              "flex shrink-0 grow-0 [&>*]:w-full",
              slideSizes[size],
              slideClassName,
            )}
          >
            {slide}
          </div>
        ))}
        <div ref={spacerRef} aria-hidden="true" className="shrink-0" style={{ display: "none" }} />
      </div>

      <p id={statusId} className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  );
}

export default Carousel;

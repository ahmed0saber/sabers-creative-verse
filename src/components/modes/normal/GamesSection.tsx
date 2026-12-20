"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ExternalLink, Github, Maximize2 } from "lucide-react";
import games from "@/data/games";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GalleryDialog } from "@/components/ui/gallery-dialog";
import { cn } from "@/lib/utils";
import { useDragScroll } from "@/hooks/use-drag-scroll";

// The row is a real scroller (drag, swipe, wheel, trackpad) that also drifts
// on its own. It holds three identical segments and keeps its position
// inside the middle one, jumping by a segment's width when it nears either
// end: the jump is invisible, so the row loops forever both ways. Each
// segment repeats the games so it's always wider than the screen.
const REPEATS_PER_SEGMENT = 2;
const SEGMENTS = 3;
const strip = Array.from({ length: REPEATS_PER_SEGMENT * SEGMENTS }, (_, copy) =>
  games.map((game, index) => ({ game, index, copy })),
).flat();
// The copy of the games that keyboard and screen-reader users get: the first
// one in the middle segment. The others are decoration for the loop.
const REAL_COPY = REPEATS_PER_SEGMENT;

// Drift speed in px per second.
const DRIFT_SPEED = 40;
// How long the row waits after the user scrolls it before drifting again.
const RESUME_DELAY = 1500;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Drifts `ref` to the left and loops it. Stops while `paused` is true, under
 * the mouse, while something inside has focus, while it's off screen, and for
 * a moment after each drag, swipe or wheel. Off with reduced motion (the row
 * still scrolls by hand). Returns the drag handlers and state for the row.
 */
function useDriftingLoop(ref: RefObject<HTMLDivElement | null>, paused: boolean) {
  const pausedRef = useRef(paused);
  const hoveredRef = useRef(false);
  const touchingRef = useRef(false);
  const lastInteractionRef = useRef(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const interacted = () => {
    lastInteractionRef.current = performance.now();
  };
  const drag = useDragScroll(ref, true, { onTakeControl: interacted, onDragEnd: interacted });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const segment = () => el.scrollWidth / SEGMENTS;
    // Back into the middle segment (give or take half a segment each way, so
    // there's room to drag before it needs to jump). Not mid-drag: the drag
    // measures from where it started.
    const wrap = () => {
      if (drag.draggingRef.current) return;
      const w = segment();
      if (el.scrollLeft < w * 0.5) el.scrollLeft += w;
      else if (el.scrollLeft >= w * 1.5) el.scrollLeft -= w;
    };
    el.scrollLeft = segment();

    let visible = false;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el);
    const ro = new ResizeObserver(wrap);
    ro.observe(el);

    // Kept as a float: scrollLeft may round each frame's small step away.
    let position = el.scrollLeft;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 100);
      last = now;
      const idle =
        visible &&
        !pausedRef.current &&
        !hoveredRef.current &&
        !touchingRef.current &&
        !drag.draggingRef.current &&
        !el.contains(document.activeElement) &&
        now - lastInteractionRef.current > RESUME_DELAY &&
        !prefersReducedMotion();
      // Picked up where the user (or a wrap) left it.
      if (Math.abs(el.scrollLeft - position) > 1) position = el.scrollLeft;
      if (idle) {
        position += (DRIFT_SPEED * elapsed) / 1000;
        el.scrollLeft = position;
        wrap();
        position = Math.abs(el.scrollLeft - position) > 1 ? el.scrollLeft : position;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Hover only counts for a mouse: a tap leaves a "hover" behind on touch.
    const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && (hoveredRef.current = true);
    const onLeave = () => (hoveredRef.current = false);
    const onTouchStart = () => {
      touchingRef.current = true;
      interacted();
    };
    const onTouchEnd = () => {
      touchingRef.current = false;
      interacted();
    };
    const onScroll = () => {
      // A user scroll (swipe momentum, trackpad, keyboard) holds off the drift.
      if (Math.abs(el.scrollLeft - position) > 1) interacted();
      wrap();
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("scroll", onScroll);
    };
    // drag.draggingRef is a stable ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  return drag;
}

// A slight, alternating tilt per card, so the row looks tossed on a table.
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-0", "-rotate-[1.5deg]"];

/**
 * "Weekend Games": a full-width row of screenshots that drifts on its own
 * and loops. It stops under the mouse, while a card has focus or the details
 * are open, and can be dragged, swiped or wheeled at any time. No titles on
 * the cards; each has an expand button that opens the game's details full
 * screen, where Prev/Next browse all the games.
 */
const GamesSection = () => {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rowRef = useRef<HTMLDivElement>(null);
  const drag = useDriftingLoop(rowRef, open);

  return (
    <section id="games" aria-labelledby="games-heading" className="py-20 relative z-10 overflow-hidden">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="animate-fade-up mb-10">
          <h2 id="games-heading" className="text-3xl md:text-5xl font-bold mb-6">
            Weekend Games
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Small games I built over weekends, just for fun. Open one to see how it plays.
          </p>
        </div>
      </div>

      <div
        ref={rowRef}
        {...drag.handlers}
        className={cn(
          "games-marquee py-6 [@media(pointer:fine)]:cursor-grab",
          drag.dragging && "cursor-grabbing select-none [&_*]:pointer-events-none",
        )}
      >
        <ul className="games-marquee-track" aria-label="Weekend games">
          {strip.map(({ game, index, copy }, i) => {
            const isClone = copy !== REAL_COPY;
            return (
              <li
                key={`${copy}-${game.id}`}
                aria-hidden={isClone || undefined}
                className="games-marquee-item"
                // Out of step, so the cards bob like they're floating.
                style={{ animationDelay: `${-(i % 5) * 0.7}s` }}
              >
                <div
                  className={cn(
                    "games-card group relative overflow-hidden rounded-2xl border border-border bg-muted shadow-lg",
                    "transition-transform duration-300 ease-out",
                    "motion-safe:hover:rotate-0 motion-safe:hover:scale-[1.04] motion-safe:focus-within:rotate-0 motion-safe:focus-within:scale-[1.04]",
                    TILTS[i % TILTS.length],
                  )}
                >
                  <img
                    src={`/images/games/${game.image}`}
                    alt={isClone ? "" : `Screenshot of ${game.title}`}
                    width={800}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="block aspect-[2/1] w-full object-cover object-top select-none"
                  />
                  <button
                    ref={
                      isClone
                        ? undefined
                        : (el) => {
                            buttonRefs.current[index] = el;
                          }
                    }
                    type="button"
                    tabIndex={isClone ? -1 : undefined}
                    aria-haspopup="dialog"
                    aria-label={`View full details: ${game.title}`}
                    title="View full details"
                    onClick={() => {
                      setShown(index);
                      setOpen(true);
                    }}
                    className={cn(
                      "absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground shadow-md backdrop-blur transition-smooth",
                      "hover:border-primary/60 hover:text-primary hover:scale-110",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    )}
                  >
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <GalleryDialog
        count={games.length}
        open={open}
        onOpenChange={setOpen}
        index={shown}
        onIndexChange={setShown}
        label="Games"
        title={(i) => games[i].title}
        // The title is kept to one line by GalleryDialog. The tagline always
        // takes exactly two lines (clamped), so the header keeps one height
        // while stepping between games.
        description={(i) => (
          <span title={games[i].tagline} className="line-clamp-2 h-10">
            {games[i].tagline}
          </span>
        )}
        onClosed={(i) => buttonRefs.current[i]?.focus()}
        contentClassName="max-w-6xl"
      >
        {(i) => {
          const game = games[i];
          return (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-10">
              <div className="space-y-4 lg:order-2 lg:sticky lg:top-8 lg:self-start">
                <img
                  src={`/images/games/${game.image}`}
                  alt={`Screenshot of ${game.title}`}
                  width={1600}
                  height={800}
                  className="w-full rounded-lg border border-border bg-muted shadow-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" asChild>
                    <a href={game.demoUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      Play it
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href={game.githubUrl} target="_blank" rel="noopener noreferrer">
                      <Github className="h-4 w-4" aria-hidden="true" />
                      Source code
                    </a>
                  </Button>
                </div>
              </div>

              <div className="space-y-6 lg:order-1">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{game.details}</p>

                <div>
                  <h3 className="font-medium mb-3">How to play</h3>
                  <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                    {game.howToPlay.map((step) => (
                      <li key={step} className="flex gap-2">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {game.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          );
        }}
      </GalleryDialog>
    </section>
  );
};

export default GamesSection;

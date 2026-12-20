"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Gauge, Pause, Play, Square, Star } from "lucide-react";
import journey from "@/data/journey";
import { cn } from "@/lib/utils";
import { useNarration } from "@/hooks/use-narration";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PixelAvatar from "./components/PixelAvatar";

/**
 * "My Journey" as a game level: the milestones are stops on a path, and a
 * pixel-art narrator walks between them with a speech bubble telling each
 * one. "Listen" plays the recorded narration: the bubble shows the line
 * being spoken and the narrator walks on as the story reaches each stop.
 * The references sit in the bubble of their year as proof links, and the
 * full story is in a collapsed section below (still in the page for SEO).
 */

const milestones = journey.milestones;
const LAST = milestones.length - 1;

// Horizontal position of each stop on the path, in % of its width.
const EDGE = 5;
const stopAt = (i: number) => EDGE + (i * (100 - 2 * EDGE)) / LAST;

// Path labels; "Pre-2014" is too wide for a stop.
const shortYear = (year: string) => (year === "Pre-2014" ? "<2014" : year === "Present" ? "Now" : year);

const proofsFor = (year: string) => journey.references.filter((ref) => ref.year === year);

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;

const SPEEDS = [1, 1.25, 1.5, 1.75, 2];

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const controlButton =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-smooth " +
  "hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
  "aria-disabled:pointer-events-none aria-disabled:opacity-30";

const JourneySection = () => {
  const [selected, setSelected] = useState(0);
  // The narration played to the end (cleared once a stop is picked).
  const [finished, setFinished] = useState(false);
  const narration = useNarration("/audio/intro.mp3", "/audio/intro.vvt", {
    // The story ends at "Now": leave the narrator there, and replay from the start.
    onEnded: () => {
      setSelected(LAST);
      setFinished(true);
    },
  });
  const narrating = narration.playing || narration.currentTime > 0;

  // While narrating, the stop the story has reached; otherwise the one picked.
  let active = selected;
  if (narrating) {
    active = 0;
    milestones.forEach((m, i) => {
      if ((m.audioStart ?? Infinity) <= narration.currentTime) active = i;
    });
  }

  // Which way the narrator faces, and how long the walk takes (longer for
  // more stops), updated whenever the active stop changes.
  const [walk, setWalk] = useState({ from: active, facing: "right", ms: 600 });
  if (walk.from !== active) {
    setWalk({
      from: active,
      facing: active < walk.from ? "left" : "right",
      ms: Math.min(350 + 140 * Math.abs(active - walk.from), 1400),
    });
  }

  const avatarRef = useRef<HTMLDivElement>(null);
  const pathScrollRef = useRef<HTMLDivElement>(null);

  // Animate the legs only while the narrator is actually moving.
  useEffect(() => {
    const el = avatarRef.current;
    if (!el) return;
    const start = (e: TransitionEvent) => {
      if (e.propertyName === "left") el.dataset.walking = "";
    };
    const end = (e: TransitionEvent) => {
      if (e.propertyName === "left") delete el.dataset.walking;
    };
    el.addEventListener("transitionrun", start);
    el.addEventListener("transitionend", end);
    el.addEventListener("transitioncancel", end);
    return () => {
      el.removeEventListener("transitionrun", start);
      el.removeEventListener("transitionend", end);
      el.removeEventListener("transitioncancel", end);
    };
  }, []);

  // On narrow screens the path scrolls: keep the active stop in view.
  useEffect(() => {
    const scroller = pathScrollRef.current;
    if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
    const left = (stopAt(active) / 100) * scroller.scrollWidth - scroller.clientWidth / 2;
    scroller.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [active]);

  const goTo = (index: number, focus = false) => {
    const i = Math.min(Math.max(index, 0), LAST);
    setSelected(i);
    setFinished(false);
    // While narrating, jump the audio to that part of the story.
    if (narrating) narration.seek(milestones[i].audioStart ?? 0);
    if (focus) document.getElementById(`journey-stop-${i}`)?.focus();
  };

  const onStopsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: LAST };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next, true);
  };

  const togglePlay = () => {
    if (narration.playing) {
      narration.pause();
      return;
    }
    // Starting fresh: replay from the beginning after the story ended,
    // otherwise begin at the picked stop.
    if (!narrating) narration.seek(finished ? 0 : (milestones[selected].audioStart ?? 0));
    setFinished(false);
    narration.play();
  };

  const stopNarration = () => {
    setSelected(active);
    narration.stop();
  };

  return (
    <section id="journey" aria-labelledby="journey-heading" className="py-20 bg-card/30">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12">
          <h2 id="journey-heading" className="text-3xl md:text-5xl font-bold mb-6">
            My Journey
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">{journey.headline}</p>
        </div>

        <audio {...narration.audioProps} />

        {/* The level */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div
            className="relative px-4 pt-5 sm:px-8 sm:pt-7"
            style={{
              backgroundImage: "radial-gradient(hsl(var(--muted-foreground) / 0.18) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          >
            {/*
              Speech bubble: one panel per stop, all stacked in one grid cell
              so the bubble is as tall as the longest and never changes size.
              Only the active one is visible.
            */}
            <div className="relative grid grid-cols-[minmax(0,1fr)] rounded-2xl border border-border bg-background/95 p-4 shadow-md sm:p-5">
              {milestones.map((m, i) => {
                const proofs = proofsFor(m.year);
                const speaking = narration.playing && i === active && narration.activeCue;
                return (
                  <div
                    key={m.year}
                    id={`journey-panel-${i}`}
                    role="tabpanel"
                    aria-labelledby={`journey-stop-${i}`}
                    aria-hidden={i !== active}
                    className={cn(
                      "[grid-area:1/1]",
                      i === active
                        ? "visible motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
                        : "invisible",
                    )}
                  >
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="rounded-md bg-primary px-2 py-0.5 font-mono text-xs font-semibold text-primary-foreground">
                        {m.year}
                      </span>
                      <h3 className="text-lg font-bold sm:text-xl">{m.title}</h3>
                    </div>
                    <p className={cn("mt-2 leading-relaxed text-muted-foreground", speaking && "sr-only")}>
                      {m.description}
                    </p>
                    {speaking && (
                      <p aria-hidden="true" className="mt-2 text-lg font-medium leading-relaxed text-foreground">
                        “{narration.activeCue?.text}”
                      </p>
                    )}
                    {proofs.length > 0 && (
                      <ul
                        className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
                        aria-label={`Proof from ${m.year}`}
                      >
                        {proofs.map((ref) => (
                          <li key={ref.url}>
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                            >
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              {ref.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
              {/* Tail pointing down at the narrator (the path doesn't scroll from sm up). */}
              <span
                aria-hidden="true"
                className="absolute -bottom-[9px] hidden h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-border bg-background motion-safe:transition-[left] motion-safe:duration-700 sm:block"
                style={{ left: `clamp(1.5rem, ${stopAt(active)}%, calc(100% - 1.5rem))` }}
              />
            </div>

            {/* The path, with the narrator walking along it. Scrolls on phones. */}
            <div
              ref={pathScrollRef}
              className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
            >
              <div className="relative h-[9rem] min-w-[36rem] sm:min-w-0">
                {/* Narrator */}
                <div
                  ref={avatarRef}
                  data-facing={walk.facing}
                  data-talking={narration.playing ? "" : undefined}
                  className="journey-avatar absolute bottom-[3.9rem] -translate-x-1/2 motion-safe:transition-[left] motion-safe:ease-in-out"
                  style={{ left: `${stopAt(active)}%`, transitionDuration: `${walk.ms}ms` }}
                >
                  <div className="sprite">
                    <PixelAvatar />
                  </div>
                  <span aria-hidden="true" className="mx-auto -mt-1 block h-1.5 w-8 rounded-full bg-foreground/15 blur-[1px]" />
                </div>

                {/* Track, filled up to the active stop */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-[2.6rem] h-1.5 rounded-full bg-muted"
                  style={{ left: `${EDGE}%`, right: `${EDGE}%` }}
                >
                  <div
                    className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-700"
                    style={{ width: `${(active / LAST) * 100}%` }}
                  />
                </div>

                {/* Stops */}
                <div role="tablist" aria-label="Journey milestones" onKeyDown={onStopsKeyDown}>
                  {milestones.map((m, i) => {
                    const isActive = i === active;
                    const visited = i <= active;
                    return (
                      <button
                        key={m.year}
                        id={`journey-stop-${i}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`journey-panel-${i}`}
                        aria-label={`${m.year}: ${m.title}`}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => goTo(i)}
                        className="group absolute bottom-1 flex w-14 -translate-x-1/2 flex-col items-center gap-2 rounded-md pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        style={{ left: `${stopAt(i)}%` }}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex items-center justify-center rounded-[3px] border-2 transition-all duration-300",
                            isActive
                              ? "h-6 w-6 border-primary bg-primary text-primary-foreground shadow-[0_0_0_4px_hsl(var(--primary)/0.2)]"
                              : visited
                                ? "h-4 w-4 border-primary bg-primary group-hover:scale-125"
                                : "h-4 w-4 border-muted-foreground/50 bg-card group-hover:scale-125 group-hover:border-primary",
                          )}
                        >
                          {i === LAST && <Star className={cn("fill-current", isActive ? "h-3.5 w-3.5" : "h-2.5 w-2.5 text-primary-foreground")} />}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "font-mono text-[11px] transition-colors",
                            isActive ? "font-semibold text-foreground" : "text-muted-foreground group-hover:text-foreground",
                          )}
                        >
                          {shortYear(m.year)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Controls: narration and stop-by-stop navigation */}
          <div className="flex flex-wrap items-center gap-3 border-t border-border bg-secondary/30 px-4 py-3 sm:flex-nowrap sm:px-6">
            <button
              type="button"
              onClick={togglePlay}
              disabled={narration.cues.length === 0}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-smooth disabled:opacity-50",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                narration.playing
                  ? "border border-border bg-card text-foreground hover:border-primary/60"
                  : "bg-primary text-primary-foreground hover:opacity-90",
              )}
            >
              {narration.playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4 fill-current" aria-hidden="true" />}
              {narration.playing ? "Pause" : narrating ? "Resume" : finished ? "Listen again" : "Listen to the story"}
            </button>
            {narrating && (
              <button type="button" onClick={stopNarration} aria-label="Stop the narration" className={controlButton}>
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            <div className="order-last flex min-w-0 flex-1 basis-48 items-center gap-3 sm:order-none sm:basis-auto">
              <input
                type="range"
                min={0}
                max={narration.duration || 1}
                step={0.1}
                value={narration.currentTime}
                onChange={(e) => narration.seek(Number(e.target.value))}
                aria-label="Narration position"
                aria-valuetext={`${formatTime(narration.currentTime)} of ${formatTime(narration.duration)}`}
                className="h-1.5 min-w-0 flex-1 cursor-pointer accent-primary"
              />
              <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                {formatTime(narration.currentTime)} / {formatTime(narration.duration)}
              </span>
            </div>

            {/* Narration speed */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Narration speed: ${narration.rate}x`}
                  className={cn(
                    "group order-2 inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-border bg-card pl-2.5 pr-2 font-mono text-xs font-semibold tabular-nums transition-smooth sm:order-none",
                    "hover:border-primary/60 hover:text-primary data-[state=open]:border-primary/60 data-[state=open]:text-primary",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  )}
                >
                  <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                  {narration.rate}x
                  <ChevronDown
                    className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                align="center"
                sideOffset={8}
                className="min-w-[5.5rem] rounded-xl border-border bg-card p-1 shadow-lg"
              >
                <DropdownMenuRadioGroup
                  value={String(narration.rate)}
                  onValueChange={(value) => narration.setRate(Number(value))}
                >
                  {SPEEDS.map((speed) => (
                    <DropdownMenuRadioItem
                      key={speed}
                      value={String(speed)}
                      className="cursor-pointer rounded-lg py-1.5 pl-7 pr-3 font-mono text-xs tabular-nums focus:bg-primary/10 focus:text-foreground data-[state=checked]:font-semibold data-[state=checked]:text-primary"
                    >
                      {speed}x
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* On phones: right after the play button, before the speed and the slider. */}
            <div className="order-1 ml-auto flex items-center gap-2 sm:order-none">
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                aria-disabled={active === 0}
                aria-label="Previous milestone"
                className={controlButton}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(active + 1)}
                aria-disabled={active === LAST}
                aria-label="Next milestone"
                className={controlButton}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* The full story, for readers who want all of it. */}
        <details className="group mt-6 rounded-2xl border border-border bg-card shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold sm:p-6 [&::-webkit-details-marker]:hidden">
            Read the full story
            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="space-y-4 border-t border-border px-5 py-5 leading-relaxed text-muted-foreground sm:px-6">
            {journey.story.split("\n\n").map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
            <h3 className="pt-2 font-semibold text-foreground">References</h3>
            <ul className="space-y-2">
              {journey.references.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm hover:text-primary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    {ref.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </section>
  );
};

export default JourneySection;

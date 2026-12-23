"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type TouchEvent,
  type TransitionEvent,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import PixelAvatar from "@/components/modes/normal/components/PixelAvatar";
import { slides } from "@/components/modes/story/slides";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

/**
 * The whole portfolio as full-screen slides, like social media stories. What
 * they show is in story/slides.tsx; this is the player: autoplay, taps,
 * swipes, keys, progress and an address for every slide.
 *
 * The progress bar is a CSS animation, and its end opens the next slide.
 */

const INTRO = 0;
const LAST = slides.length - 1;

// The address of each slide: /story/#skills. The intro has none.
const slideHash = (slide: number) => (slide === INTRO ? "" : `#${slides[slide].id}`);
const slideFromHash = (hash: string) => {
  const slide = slides.findIndex(({ id }) => `#${id}` === hash.toLowerCase());
  return slide === -1 ? undefined : slide;
};

const tints = ["--blue", "--purple", "--cyan", "--orange"];

const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};

// Later address changes arrive through the hashchange listener.
const subscribeNever = () => () => {};
// While coming from another page, the address can still be that page's.
const readLinkedSlide = () =>
  window.location.pathname.startsWith("/story") ? (slideFromHash(window.location.hash) ?? INTRO) : INTRO;

const SWIPE_DISTANCE = 50;

const controlButton =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-fast " +
  "hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
  "disabled:opacity-30";

const StoryMode = () => {
  // Until the visitor moves, show the slide in the address.
  const linkedSlide = useSyncExternalStore(subscribeNever, readLinkedSlide, () => INTRO);
  const [pickedSlide, setPicked] = useState<number | null>(null);
  const slide = pickedSlide ?? linkedSlide;
  const { title, content } = slides[slide];
  // null: the visitor hasn't chosen, so play unless they prefer less motion.
  const [pauseChoice, setPauseChoice] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const tabHidden = useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
  const paused = pauseChoice ?? reducedMotion;

  // Which way the avatar faces, updated whenever the slide changes.
  const [walk, setWalk] = useState({ from: slide, facing: "right" });
  if (walk.from !== slide) {
    setWalk({ from: slide, facing: slide < walk.from ? "left" : "right" });
  }

  const goTo = (target: number) => setPicked(Math.min(Math.max(target, INTRO), LAST));
  // On the last slide there is nothing left to pause, so it starts again.
  const togglePause = () => (slide === LAST ? goTo(INTRO) : setPauseChoice(!paused));

  // Slides never scroll. They are written to fit; when one still doesn't (a
  // tiny screen, a phone on its side, larger text), scale it down until it does.
  const areaRef = useRef<HTMLDivElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const area = areaRef.current;
    const element = slideRef.current;
    if (!area || !element) return;
    const fit = () => {
      element.style.zoom = "1";
      // A fixed width, or the slide would reflow wider as it shrinks and its
      // images would grow back.
      element.style.width = `${area.clientWidth}px`;
      element.style.zoom = String(Math.min(1, area.clientHeight / element.offsetHeight));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [slide]);

  // Keep the address on the current slide, so it can be copied and shared.
  // Not before the visitor moves: the linked slide is still being read from it.
  const moved = pickedSlide !== null;
  useEffect(() => {
    if (!moved) return;
    const { pathname, search, hash } = window.location;
    if (hash !== slideHash(slide)) {
      window.history.replaceState(null, "", `${pathname}${search}${slideHash(slide)}`);
    }
  }, [slide, moved]);

  // Load the next slide's images while this one is being read.
  useEffect(() => {
    slides[slide + 1]?.images?.forEach((src) => {
      new Image().src = src;
    });
  }, [slide]);

  // Re-attached on every render, so the handlers always see the current state.
  useEffect(() => {
    const onHashChange = () => goTo(slideFromHash(window.location.hash) ?? INTRO);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[role='menu'], input, textarea")) return;
      // Space on a focused button or link belongs to that control.
      if (event.key === " " && target?.closest("a, button")) return;
      const actions: Record<string, () => void> = {
        ArrowRight: () => goTo(slide + 1),
        ArrowLeft: () => goTo(slide - 1),
        Home: () => goTo(INTRO),
        End: () => goTo(LAST),
        " ": togglePause,
      };
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  // Tap the left third to go back, anywhere else to go on.
  const onStageClick = (event: MouseEvent<HTMLDivElement>) => {
    if (window.getSelection()?.toString()) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    goTo(slide + (event.clientX - left < width / 3 ? -1 : 1));
  };

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    goTo(slide + (dx < 0 ? 1 : -1));
  };

  // Move the avatar's legs only while it is on its way to the next stop.
  const setWalking = (walking: boolean) => (event: TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName !== "left") return;
    if (walking) event.currentTarget.dataset.walking = "";
    else delete event.currentTarget.dataset.walking;
  };

  const renderProgress = (i: number) => {
    if (i > slide) return null;
    // Nothing is counting down on the last slide, or when autoplay is off.
    if (i < slide || slide === LAST || (reducedMotion && paused)) {
      return <span className="block h-full bg-primary" />;
    }
    return (
      <span
        key={slide}
        className="story-progress block h-full bg-primary"
        style={{
          animationDuration: `${slides[slide].seconds}s`,
          animationPlayState: paused || tabHidden ? "paused" : "running",
        }}
        onAnimationEnd={() => goTo(slide + 1)}
      />
    );
  };

  const PlayIcon = slide === LAST ? RotateCcw : paused ? Play : Pause;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={`${profile.name}'s portfolio`}
      className="story-page flex h-[100svh] flex-col pt-[122px]"
    >
      <div aria-hidden="true" className="mx-auto flex w-full max-w-5xl gap-1 px-4 pt-3 sm:gap-1.5 sm:px-6">
        {slides.map(({ id }, i) => (
          <span key={id} className="h-1 flex-1 overflow-hidden rounded-full bg-primary/20">
            {renderProgress(i)}
          </span>
        ))}
      </div>

      <div
        className="relative flex min-h-0 flex-1 cursor-pointer touch-pan-y flex-col overflow-hidden"
        onClick={onStageClick}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(60rem 30rem at 50% 100%, hsl(var(${tints[slide % tints.length]}) / 0.16), transparent)`,
          }}
        />

        <div ref={areaRef} className="relative flex min-h-0 flex-1 flex-col justify-center overflow-hidden">
          <div
            key={slide}
            ref={slideRef}
            role="group"
            aria-roledescription="slide"
            aria-label={`${slide + 1} of ${slides.length}`}
            className="story-slide mx-auto w-full max-w-5xl shrink-0 px-6 py-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500"
          >
            {slide === INTRO ? (
              <h1 className="mb-4 text-4xl font-bold sm:text-7xl">{title}</h1>
            ) : (
              <h2 className={cn("mb-3 text-3xl font-bold sm:mb-8 sm:text-5xl", slide === LAST && "text-4xl sm:text-6xl")}>
                {title}
              </h2>
            )}

            {content}
          </div>
        </div>

        {/* The avatar walks across the screen as the story moves on. */}
        <div aria-hidden="true" className="relative mx-auto h-20 w-full max-w-5xl shrink-0 [@media(max-height:740px)]:hidden">
          <div
            data-facing={walk.facing}
            className="journey-avatar absolute bottom-0 -translate-x-1/2 motion-safe:transition-[left] motion-safe:duration-1000 motion-safe:ease-in-out"
            style={{ left: `${8 + (84 * slide) / LAST}%` }}
            onTransitionRun={setWalking(true)}
            onTransitionEnd={setWalking(false)}
            onTransitionCancel={setWalking(false)}
          >
            <div className="sprite">
              <PixelAvatar />
            </div>
          </div>
        </div>
      </div>

      {/* Announced only when the visitor moves the slides, not on autoplay. */}
      <p className="sr-only" aria-live={paused ? "polite" : "off"}>
        {title}
      </p>

      <div className="story-controls border-t border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            className={controlButton}
            onClick={() => goTo(slide - 1)}
            disabled={slide === INTRO}
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={controlButton}
            onClick={togglePause}
            aria-label={slide === LAST ? "Watch again" : paused ? "Play" : "Pause"}
          >
            <PlayIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={controlButton}
            onClick={() => goTo(slide + 1)}
            disabled={slide === LAST}
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default StoryMode;

"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";

/**
 * Free-mode mouse dragging for a horizontally scrolling element: the content
 * follows the pointer, keeps a little momentum on release, and stops wherever
 * it ends (no snapping). Touch and pens already scroll natively, so only the
 * mouse is handled. A drag swallows the click that ends it, so dragging across
 * a button doesn't press it. Same feel as the `Carousel` track.
 */

// Pointer travel (px) before a press becomes a drag; below it, clicks go through.
const DRAG_THRESHOLD = 6;
// Momentum: velocity decay per 16ms frame, the speed (px/ms) below which it
// stops, and the fastest throw.
const FRICTION = 0.94;
const MIN_SPEED = 0.02;
const MAX_SPEED = 2.5;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

interface DragScrollOptions {
  /** The user takes over (mouse press, wheel or touch): cancel any programmatic scroll. */
  onTakeControl?: () => void;
  /** A drag has ended (after the element moved). */
  onDragEnd?: () => void;
  /** Ref to keep in sync with "a drag is in progress"; the hook makes its own if left out. */
  draggingRef?: RefObject<boolean>;
}

export function useDragScroll<T extends HTMLElement>(
  ref: RefObject<T | null>,
  enabled = true,
  { onTakeControl, onDragEnd, draggingRef: externalDraggingRef }: DragScrollOptions = {},
) {
  const dragRef = useRef<DragState | null>(null);
  const momentumRef = useRef(0);
  const suppressClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => () => cancelAnimationFrame(momentumRef.current), []);

  // True while a drag is in progress (the pointer has moved past the
  // threshold). A ref, so callbacks can read it without re-subscribing.
  const ownDraggingRef = useRef(false);
  const draggingRef = externalDraggingRef ?? ownDraggingRef;

  /** Stop any momentum, e.g. before scrolling the element programmatically. */
  const stop = useCallback(() => cancelAnimationFrame(momentumRef.current), []);

  const takeControl = () => {
    stop();
    onTakeControl?.();
  };

  const onPointerDown = (event: PointerEvent<T>) => {
    if (!enabled || event.pointerType !== "mouse" || event.button !== 0) return;
    const el = ref.current;
    if (!el) return;
    takeControl();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: el.scrollLeft,
      moved: false,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
  };

  const onPointerMove = (event: PointerEvent<T>) => {
    const drag = dragRef.current;
    const el = ref.current;
    if (!drag || !el || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      drag.moved = true;
      draggingRef.current = true;
      el.setPointerCapture(drag.pointerId);
      setDragging(true);
    }
    const now = performance.now();
    const elapsed = Math.max(now - drag.lastTime, 1);
    // Smoothed, so one jittery event doesn't decide the throw.
    drag.velocity = 0.8 * ((event.clientX - drag.lastX) / elapsed) + 0.2 * drag.velocity;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    el.scrollLeft = drag.startLeft - dx;
  };

  const endDrag = (event: PointerEvent<T>) => {
    const drag = dragRef.current;
    const el = ref.current;
    if (!drag || !el || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) return;
    draggingRef.current = false;

    if (el.hasPointerCapture(drag.pointerId)) el.releasePointerCapture(drag.pointerId);
    setDragging(false);
    onDragEnd?.();
    // The drag ends with a click on whatever is under the pointer; swallow it.
    suppressClickRef.current = true;
    window.setTimeout(() => (suppressClickRef.current = false), 0);

    // A pause before letting go means no throw.
    const idle = performance.now() - drag.lastTime > 80;
    let speed = idle ? 0 : Math.max(-MAX_SPEED, Math.min(MAX_SPEED, -drag.velocity));
    if (prefersReducedMotion() || Math.abs(speed) < MIN_SPEED * 5) return;

    let last = performance.now();
    const glide = (now: number) => {
      const elapsed = now - last;
      last = now;
      const before = el.scrollLeft;
      el.scrollLeft = before + speed * elapsed;
      speed *= Math.pow(FRICTION, elapsed / 16);
      const hitEdge = Math.abs(el.scrollLeft - before) < 0.5;
      if (Math.abs(speed) > MIN_SPEED && !hitEdge) momentumRef.current = requestAnimationFrame(glide);
    };
    momentumRef.current = requestAnimationFrame(glide);
  };

  const onClickCapture = (event: MouseEvent<T>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  return {
    dragging,
    stop,
    draggingRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onClickCapture,
      onWheel: takeControl,
      onTouchStart: takeControl,
      onDragStart: (event: MouseEvent<T>) => event.preventDefault(),
    },
  };
}

export default useDragScroll;

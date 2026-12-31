"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type Ref } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Full-screen image viewer: swipe or drag with the mouse, Prev/Next buttons,
 * Left/Right/Home/End keys. Zoom with the buttons, the wheel, a pinch, a double
 * click or tap, or the +, - and 0 keys; while zoomed in, dragging and the arrow
 * keys move around the image. Escape, the close button or a click beside the
 * image closes it. Import it lazily (see ArticleImages).
 */

export interface LightboxImage {
  src: string;
  alt: string;
  /** Natural size; 0 while the image hasn't loaded. */
  width: number;
  height: number;
}

interface ImageLightboxProps {
  images: LightboxImage[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  index: number;
  onIndexChange: (index: number) => void;
  /** Called when the dialog closes, to move focus. */
  onClosed: () => void;
}

// Pointer travel (px) before a press becomes a drag; below it, it's a click.
const DRAG_THRESHOLD = 6;
// A release changes the image past this share of the width, or on a flick (px/ms).
const SWIPE_DISTANCE = 0.2;
const SWIPE_SPEED = 0.4;
// Small images are enlarged, but only up to this, so they don't turn to blur.
const MAX_UPSCALE = 2;
// Zoom is relative to the fitted size. Larger images can go further, up to their natural size.
const MAX_ZOOM = 4;
const ZOOM_STEP = 1.5;
const DOUBLE_CLICK_ZOOM = 2.5;
// Two clicks this close in time (ms) and place (px) are a double click. Timed
// here because touch browsers don't all send dblclick.
const DOUBLE_CLICK_TIME = 300;
const DOUBLE_CLICK_DISTANCE = 30;
// How far an arrow key moves a zoomed image (px).
const PAN_STEP = 80;

interface Point {
  x: number;
  y: number;
}

/** `x` and `y` move the image's center away from the center of the stage. */
interface Zoom extends Point {
  scale: number;
  atMax: boolean;
  /** False while following a pointer or the wheel. */
  animate: boolean;
}

const FITTED: Zoom = { scale: 1, x: 0, y: 0, atMax: false, animate: true };

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const buttonClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-smooth " +
  "hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white " +
  "aria-disabled:pointer-events-none aria-disabled:opacity-30";

const Slide = ({ image, zoom, ref }: { image: LightboxImage; zoom: Zoom; ref?: Ref<HTMLImageElement> }) => {
  const [size, setSize] = useState({ width: image.width, height: image.height });
  return (
    <img
      ref={ref}
      src={image.src}
      alt={image.alt}
      draggable={false}
      onLoad={({ currentTarget: img }) => setSize({ width: img.naturalWidth, height: img.naturalHeight })}
      className={cn(
        "h-auto max-h-full max-w-full rounded-md",
        zoom.animate && "transition-transform duration-200 ease-out motion-reduce:transition-none",
      )}
      style={{
        // The largest width that fits the slide (a size container) both ways.
        width:
          size.width && size.height
            ? `min(100cqw, ${size.width * MAX_UPSCALE}px, 100cqh * ${size.width / size.height})`
            : undefined,
        transform: zoom.scale > 1 ? `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` : undefined,
      }}
    />
  );
};

const ImageLightbox = ({ images, open, onOpenChange, index, onIndexChange, onClosed }: ImageLightboxProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  // The pressed pointers' latest positions: one drags, two pinch.
  const pointersRef = useRef(new Map<number, Point>());
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    speed: number;
    moved: boolean;
    /** Moves around the zoomed image instead of swiping to another one. */
    pan: boolean;
  } | null>(null);
  const lastClickRef = useRef<(Point & { time: number }) | null>(null);
  // The click that ends a drag must not close the dialog.
  const suppressClickRef = useRef(false);
  // How far the track is dragged from its resting place; null when not dragging.
  const [offset, setOffset] = useState<number | null>(null);
  const [zoom, setZoom] = useState(FITTED);
  const zoomed = zoom.scale > 1;
  const last = images.length - 1;

  const go = (next: number) => {
    if (next < 0 || next > last || next === index) return;
    setZoom(FITTED);
    onIndexChange(next);
  };

  /** Scales by `factor`, keeping the point at `at` (client px; the center by default) in place, then moves by `by`. */
  const changeZoom = useCallback((factor: number, { at, by, animate = true }: { at?: Point; by?: Point; animate?: boolean } = {}) => {
    const stage = stageRef.current;
    const image = imageRef.current;
    // No size yet: the image hasn't loaded.
    if (!stage || !image?.naturalWidth || !image.offsetWidth) return;
    const box = stage.getBoundingClientRect();
    const originX = at ? at.x - box.left - box.width / 2 : 0;
    const originY = at ? at.y - box.top - box.height / 2 : 0;
    const max = Math.max(MAX_ZOOM, image.naturalWidth / image.offsetWidth);
    const { offsetWidth, offsetHeight } = image;

    setZoom((current) => {
      const scale = clamp(current.scale * factor, 1, max);
      const ratio = scale / current.scale;
      // The image's edges can't be pulled inside the stage.
      const limitX = Math.max(0, (offsetWidth * scale - box.width) / 2);
      const limitY = Math.max(0, (offsetHeight * scale - box.height) / 2);
      return {
        scale,
        x: clamp(originX - (originX - current.x) * ratio + (by?.x ?? 0), -limitX, limitX),
        y: clamp(originY - (originY - current.y) * ratio + (by?.y ?? 0), -limitY, limitY),
        atMax: scale === max,
        animate,
      };
    });
  }, []);

  // The stage mounts each time the dialog opens, hence a callback ref.
  const attachStage = useCallback(
    (stage: HTMLDivElement) => {
      stageRef.current = stage;
      // Not onWheel: React's listener is passive, so it couldn't stop Ctrl + wheel
      // (also what a trackpad pinch sends) from zooming the page.
      const onWheel = (event: WheelEvent) => {
        event.preventDefault();
        const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * 33 : event.deltaY;
        // Trackpad pinches come in much smaller steps than wheel notches.
        const change = event.ctrlKey ? clamp(delta, -25, 25) * 0.01 : clamp(delta, -200, 200) * 0.002;
        changeZoom(Math.exp(-change), { at: { x: event.clientX, y: event.clientY }, animate: false });
      };
      stage.addEventListener("wheel", onWheel, { passive: false });
      // Keeps a zoomed image within the stage when the window is resized or rotated.
      const observer = new ResizeObserver(() => changeZoom(1, { animate: false }));
      observer.observe(stage);
      return () => {
        stage.removeEventListener("wheel", onWheel);
        observer.disconnect();
        stageRef.current = null;
      };
    },
    [changeZoom],
  );

  const onKeyDown = (event: KeyboardEvent) => {
    // Browser shortcuts, e.g. Ctrl + "+" or Alt + Left.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const zoomFactors: Record<string, number> = { "+": ZOOM_STEP, "=": ZOOM_STEP, "-": 1 / ZOOM_STEP, "0": 0 };
    const factor = zoomFactors[event.key];
    if (factor !== undefined) {
      event.preventDefault();
      changeZoom(factor);
      return;
    }
    const pans: Record<string, Point> = {
      ArrowLeft: { x: PAN_STEP, y: 0 },
      ArrowRight: { x: -PAN_STEP, y: 0 },
      ArrowUp: { x: 0, y: PAN_STEP },
      ArrowDown: { x: 0, y: -PAN_STEP },
    };
    if (zoomed && pans[event.key]) {
      event.preventDefault();
      changeZoom(1, { by: pans[event.key] });
      return;
    }
    const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const pointers = pointersRef.current;
    // A primary pointer starts a new gesture, whatever was left of the last one.
    if (event.isPrimary) pointers.clear();
    else if (pointers.size !== 1) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      // A pinch takes over from the drag.
      dragRef.current = null;
      setOffset(null);
      suppressClickRef.current = true;
      return;
    }
    suppressClickRef.current = false;
    dragRef.current = {
      id: event.pointerId,
      pan: zoomed,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      speed: 0,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent) => {
    const pointers = pointersRef.current;
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const point = { x: event.clientX, y: event.clientY };
    pointers.set(event.pointerId, point);
    const moved = { x: point.x - previous.x, y: point.y - previous.y };

    if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== event.pointerId)![1];
      const spread = (from: Point) => Math.max(Math.hypot(from.x - other.x, from.y - other.y), 1);
      changeZoom(spread(point) / spread(previous), {
        at: { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 },
        // The middle of the pinch moves half as far as the finger.
        by: { x: moved.x / 2, y: moved.y / 2 },
        animate: false,
      });
      return;
    }

    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    const distance = event.clientX - drag.startX;
    if (!drag.moved) {
      const travel = drag.pan ? Math.hypot(distance, event.clientY - drag.startY) : Math.abs(distance);
      if (travel < DRAG_THRESHOLD) return;
      drag.moved = true;
      event.currentTarget.setPointerCapture(drag.id);
    }
    if (drag.pan) {
      changeZoom(1, { by: moved, animate: false });
      return;
    }
    drag.speed = (event.clientX - drag.lastX) / Math.max(event.timeStamp - drag.lastTime, 1);
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    // Nothing further that way: follow the pointer reluctantly.
    const atEdge = distance > 0 ? index === 0 : index === last;
    setOffset(atEdge ? distance / 4 : distance);
  };

  const endDrag = (event: PointerEvent) => {
    const pointers = pointersRef.current;
    const wasPinch = pointers.size === 2 && pointers.has(event.pointerId);
    pointers.delete(event.pointerId);
    if (wasPinch) {
      // Barely zoomed: settle back, so the next swipe changes the image.
      setZoom((current) => (current.scale < 1.1 ? FITTED : current));
      // The finger still down goes on to move the image, never to swipe.
      const [[id, { x, y }]] = pointers;
      dragRef.current = { id, pan: true, startX: x, startY: y, lastX: x, lastTime: event.timeStamp, speed: 0, moved: true };
      return;
    }

    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    dragRef.current = null;
    setOffset(null);
    if (!drag.moved) return;
    suppressClickRef.current = true;
    // Cancelled: the browser took over (e.g. a pinch), so it wasn't a swipe.
    if (event.type === "pointercancel" || drag.pan) return;

    const distance = event.clientX - drag.startX;
    // A pause before letting go isn't a flick; nor is one back towards the start.
    const flicked =
      event.timeStamp - drag.lastTime < 80 && Math.abs(drag.speed) > SWIPE_SPEED && drag.speed * distance > 0;
    if (flicked || Math.abs(distance) > event.currentTarget.clientWidth * SWIPE_DISTANCE) {
      go(distance < 0 ? index + 1 : index - 1);
    }
  };

  const onClick = (event: MouseEvent) => {
    const suppressed = suppressClickRef.current;
    suppressClickRef.current = false;
    const lastClick = lastClickRef.current;
    lastClickRef.current = null;
    if (suppressed) return;
    if (!(event.target instanceof HTMLImageElement)) {
      onOpenChange(false);
      return;
    }

    const click = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    const isDouble =
      lastClick &&
      click.time - lastClick.time < DOUBLE_CLICK_TIME &&
      Math.hypot(click.x - lastClick.x, click.y - lastClick.y) < DOUBLE_CLICK_DISTANCE;
    if (!isDouble) lastClickRef.current = click;
    else if (zoomed) setZoom(FITTED);
    else changeZoom(DOUBLE_CLICK_ZOOM, { at: click });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/90" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onKeyDown={onKeyDown}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            setZoom(FITTED);
            onClosed();
          }}
          className="fixed inset-0 z-50 flex flex-col text-white focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        >
          <DialogTitle className="sr-only">Article images</DialogTitle>

          <div className="flex items-center justify-between p-4">
            <p aria-live="polite" aria-atomic="true" className="text-sm font-medium tabular-nums">
              <span className="sr-only">Image </span>
              {index + 1} / {images.length}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => changeZoom(1 / ZOOM_STEP)}
                aria-disabled={!zoomed}
                aria-label="Zoom out"
                className={buttonClass}
              >
                <ZoomOut className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => changeZoom(ZOOM_STEP)}
                aria-disabled={zoom.atMax}
                aria-label="Zoom in"
                className={buttonClass}
              >
                <ZoomIn className="h-5 w-5" aria-hidden="true" />
              </button>
              <DialogClose aria-label="Close" className={buttonClass}>
                <X className="h-5 w-5" aria-hidden="true" />
              </DialogClose>
            </div>
          </div>

          {/* All touch gestures here are ours: swipe, pan and pinch. */}
          <div
            ref={attachStage}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClick={onClick}
            className={cn(
              "min-h-0 flex-1 touch-none select-none overflow-hidden",
              (zoomed || images.length > 1) && "cursor-grab active:cursor-grabbing",
            )}
          >
            <div
              dir="ltr"
              className={cn("flex h-full", offset === null && "transition-transform duration-300 ease-out motion-reduce:transition-none")}
              style={{ transform: `translateX(calc(${-index * 100}% + ${offset ?? 0}px))` }}
            >
              {images.map((image, i) => (
                <div key={i} aria-hidden={i !== index} className="h-full w-full shrink-0 px-4 sm:px-20">
                  <div className="flex h-full items-center justify-center [container-type:size]">
                    <Slide image={image} zoom={i === index ? zoom : FITTED} ref={i === index ? imageRef : undefined} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Below the image on phones, beside it on wider screens. */}
          <div className="flex min-h-4 justify-center gap-4 p-4 sm:min-h-[4.75rem]">
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-disabled={index === 0}
                  aria-label="Previous image"
                  className={cn(buttonClass, "sm:absolute sm:left-4 sm:top-1/2 sm:-translate-y-1/2")}
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-disabled={index === last}
                  aria-label="Next image"
                  className={cn(buttonClass, "sm:absolute sm:right-4 sm:top-1/2 sm:-translate-y-1/2")}
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
};

export default ImageLightbox;

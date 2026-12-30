"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Full-screen image viewer: swipe or drag with the mouse, Prev/Next buttons,
 * Left/Right/Home/End keys. Escape, the close button or a click beside the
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

const buttonClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-smooth " +
  "hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white " +
  "aria-disabled:pointer-events-none aria-disabled:opacity-30";

const Slide = ({ image }: { image: LightboxImage }) => {
  const [size, setSize] = useState({ width: image.width, height: image.height });
  return (
    <img
      src={image.src}
      alt={image.alt}
      draggable={false}
      onLoad={({ currentTarget: img }) => setSize({ width: img.naturalWidth, height: img.naturalHeight })}
      className="h-auto max-h-full max-w-full rounded-md"
      // The largest width that fits the slide (a size container) both ways.
      style={
        size.width && size.height
          ? { width: `min(100cqw, ${size.width * MAX_UPSCALE}px, 100cqh * ${size.width / size.height})` }
          : undefined
      }
    />
  );
};

const ImageLightbox = ({ images, open, onOpenChange, index, onIndexChange, onClosed }: ImageLightboxProps) => {
  const dragRef = useRef<{ id: number; startX: number; lastX: number; lastTime: number; speed: number; moved: boolean } | null>(null);
  // The click that ends a drag must not close the dialog.
  const suppressClickRef = useRef(false);
  // How far the track is dragged from its resting place; null when not dragging.
  const [offset, setOffset] = useState<number | null>(null);
  const last = images.length - 1;

  const go = (next: number) => {
    if (next >= 0 && next <= last) onIndexChange(next);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  };

  const onPointerDown = (event: PointerEvent) => {
    suppressClickRef.current = false;
    if (!event.isPrimary || event.button !== 0) return;
    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      speed: 0,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    const distance = event.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      drag.moved = true;
      event.currentTarget.setPointerCapture(drag.id);
    }
    drag.speed = (event.clientX - drag.lastX) / Math.max(event.timeStamp - drag.lastTime, 1);
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    // Nothing further that way: follow the pointer reluctantly.
    const atEdge = distance > 0 ? index === 0 : index === last;
    setOffset(atEdge ? distance / 4 : distance);
  };

  const endDrag = (event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    dragRef.current = null;
    setOffset(null);
    if (!drag.moved) return;
    suppressClickRef.current = true;
    // Cancelled: the browser took over (e.g. a pinch), so it wasn't a swipe.
    if (event.type === "pointercancel") return;

    const distance = event.clientX - drag.startX;
    // A pause before letting go isn't a flick; nor is one back towards the start.
    const flicked =
      event.timeStamp - drag.lastTime < 80 && Math.abs(drag.speed) > SWIPE_SPEED && drag.speed * distance > 0;
    if (flicked || Math.abs(distance) > event.currentTarget.clientWidth * SWIPE_DISTANCE) {
      go(distance < 0 ? index + 1 : index - 1);
    }
  };

  const onClick = (event: MouseEvent) => {
    if (!suppressClickRef.current && !(event.target instanceof HTMLImageElement)) onOpenChange(false);
    suppressClickRef.current = false;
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
            <DialogClose aria-label="Close" className={buttonClass}>
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogClose>
          </div>

          {/* Horizontal swipes are ours; pinch zoom stays with the browser. */}
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClick={onClick}
            className={cn(
              "min-h-0 flex-1 touch-pinch-zoom select-none overflow-hidden",
              images.length > 1 && (offset === null ? "cursor-grab" : "cursor-grabbing"),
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
                    <Slide image={image} />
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

"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CardDetailsDialog } from "@/components/ui/card-details-dialog";

/**
 * A full-screen details dialog that steps through a list (books,
 * certificates…) without closing: Prev/Next buttons, Left/Right arrow keys
 * and a "3 / 12" counter. Controlled: the parent owns `open`, the shown
 * `index` and its own triggers. Closing leaves `index` alone, so the last
 * item stays on screen while the dialog fades out, and `onClosed` gets it
 * back to focus that item's trigger.
 */

interface GalleryDialogProps {
  /** Number of items. */
  count: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The item shown. */
  index: number;
  onIndexChange: (index: number) => void;
  /** Accessible name of the list, e.g. "Books". */
  label: string;
  /** Heading for the open item. */
  title: (index: number) => string;
  /** Optional line under the heading. */
  description?: (index: number) => ReactNode;
  /** Body for the open item. */
  children: (index: number) => ReactNode;
  /** Called with the last shown index when the dialog closes, to move focus. */
  onClosed?: (index: number) => void;
  contentClassName?: string;
}

const navButton =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-smooth " +
  "hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
  "aria-disabled:pointer-events-none aria-disabled:opacity-30";

export function GalleryDialog({
  count,
  open,
  onOpenChange,
  index,
  onIndexChange,
  label,
  title,
  description,
  children,
  onClosed,
  contentClassName,
}: GalleryDialogProps) {
  const current = index;
  const canPrev = current > 0;
  const canNext = current < count - 1;

  const go = (next: number) => {
    if (next >= 0 && next < count) onIndexChange(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: count - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  };

  return (
    <CardDetailsDialog
      title={title(current)}
      // One line, so stepping between items never changes the header's height.
      titleClassName="truncate"
      description={description?.(current)}
      trigger={null}
      open={open}
      onOpenChange={onOpenChange}
      onCloseAutoFocus={(event) => {
        if (onClosed) {
          event.preventDefault();
          onClosed(current);
        }
      }}
      onKeyDown={onKeyDown}
      contentClassName={contentClassName}
      headerActions={
        <div className="flex items-center gap-2 self-center">
          <p aria-live="polite" aria-atomic="true" className="mr-1 text-sm font-medium tabular-nums text-muted-foreground max-sm:sr-only">
            <span className="sr-only">{label}: </span>
            <span className="text-foreground">{current + 1}</span> / {count}
          </p>
          <button type="button" onClick={() => go(current - 1)} aria-disabled={!canPrev} aria-label={`Previous: ${label}`} className={navButton}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(current + 1)} aria-disabled={!canNext} aria-label={`Next: ${label}`} className={navButton}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      }
    >
      {/* Re-keyed so each item fades in. */}
      <div key={current} className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
        {children(current)}
      </div>
    </CardDetailsDialog>
  );
}

export default GalleryDialog;

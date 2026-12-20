"use client";

import type { KeyboardEvent, ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CardDetailsDialogProps {
  /** Heading of the full-screen view; also names the trigger button. */
  title: string;
  /** Optional line under the heading (e.g. company or period). */
  description?: ReactNode;
  /** The full, untruncated details. */
  children: ReactNode;
  /** Positioning classes for the trigger button. */
  triggerClassName?: string;
  /** Classes for the body's inner wrapper, e.g. a wider max-width. */
  contentClassName?: string;
  /**
   * Custom trigger element (rendered via `asChild`) in place of the round
   * expand button. Pass `null` for no trigger, when the dialog is opened
   * through `open`/`onOpenChange` instead.
   */
  trigger?: ReactNode;
  /** Controlled open state; leave both out to let the dialog manage itself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when focus would return to the trigger; call `preventDefault()` to move it elsewhere. */
  onCloseAutoFocus?: (event: Event) => void;
  /** Classes for the heading, e.g. `truncate` to keep it on one line. */
  titleClassName?: string;
  /** Extra controls in the header, before the close button (e.g. Prev/Next). */
  headerActions?: ReactNode;
  /** Key handler for the whole dialog (e.g. arrow keys to step through items). */
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * An expand button for a compact card that opens the card's full details in
 * a full-screen dialog (edge to edge on phones, inset on larger screens).
 */
export function CardDetailsDialog({
  title,
  description,
  children,
  triggerClassName,
  contentClassName,
  trigger,
  open,
  onOpenChange,
  onCloseAutoFocus,
  titleClassName,
  headerActions,
  onKeyDown,
}: CardDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger !== undefined ? (
        trigger !== null && <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`View full details: ${title}`}
            title="View full details"
            className={cn(
              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground shadow-sm backdrop-blur transition-smooth",
              "hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              triggerClassName,
            )}
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </DialogTrigger>
      )}
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          // React events bubble through portals: keep presses in here from
          // starting a mouse drag on the carousel behind the dialog.
          onPointerDown={(event) => event.stopPropagation()}
          onCloseAutoFocus={onCloseAutoFocus}
          onKeyDown={onKeyDown}
          className={cn(
            "fixed inset-0 z-50 flex flex-col bg-background shadow-2xl outline-none",
            "sm:inset-4 sm:rounded-xl sm:border sm:border-border lg:inset-8",
            "duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          )}
        >
          <div className="flex items-start gap-4 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
            <div className="min-w-0 flex-1 self-center">
              <DialogTitle className={cn("text-lg sm:text-xl font-semibold leading-snug", titleClassName)}>{title}</DialogTitle>
              {description && (
                <DialogDescription className="mt-1 text-sm text-muted-foreground">{description}</DialogDescription>
              )}
            </div>
            {headerActions}
            <DialogClose
              className={cn(
                "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-smooth",
                "hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              )}
            >
              <X className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div className={cn("mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8", contentClassName)}>{children}</div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

export default CardDetailsDialog;

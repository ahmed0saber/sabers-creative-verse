"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/**
 * Accessible infinite marquee.
 *
 * - Screen readers get one plain list; the second (looping) copy is aria-hidden.
 * - Pauses on hover and while its "view all" dialog is open.
 * - "View all" opens a dialog with every item as a static list, so nobody has
 *   to chase moving text to read it.
 * - With prefers-reduced-motion it doesn't move at all: the items wrap and
 *   center instead.
 */
interface MarqueeProps {
  label: string;
  items: ReactNode[];
  /** Seconds for one full loop. */
  duration?: number;
  className?: string;
  /** Title shown above the track; the "view all" button sits on its right. */
  header?: ReactNode;
}

export function Marquee({ label, items, duration = 40, className, header }: MarqueeProps) {
  const [open, setOpen] = useState(false);

  const list = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : label}
      className={cn(
        "flex shrink-0 items-center gap-3 pr-3",
        "motion-reduce:flex-wrap motion-reduce:justify-start motion-reduce:pr-0",
        hidden && "motion-reduce:hidden",
      )}
    >
      {items.map((item, index) => (
        <li key={index} className="shrink-0">
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className={cn("marquee", className)} data-paused={open}>
        <div className="mb-6 sm:mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          {header && <div className="min-w-0">{header}</div>}
          <DialogTrigger asChild>
            <button
              type="button"
              className="ml-auto inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-border bg-card/80 px-4 text-sm text-muted-foreground shadow-sm backdrop-blur transition-smooth hover:border-primary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:hidden"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
              View all {items.length}
              <span className="sr-only">: {label}</span>
            </button>
          </DialogTrigger>
        </div>

        <div className="marquee-mask overflow-hidden py-1 motion-reduce:[mask-image:none] motion-reduce:[-webkit-mask-image:none]">
          <div
            className="marquee-track flex w-max motion-reduce:w-full motion-reduce:justify-start"
            style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
          >
            {list(false)}
            {list(true)}
          </div>
        </div>

        <DialogContent className="max-h-[85vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl">{label}</DialogTitle>
            <DialogDescription>{items.length} technologies and tools</DialogDescription>
          </DialogHeader>
          <ul className="mt-2 flex flex-wrap gap-3">
            {items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </DialogContent>
      </div>
    </Dialog>
  );
}

export default Marquee;

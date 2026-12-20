"use client";

import { useRef, useState, type PointerEvent, type SyntheticEvent } from "react";
import { Star } from "lucide-react";
import { books, type Book } from "@/data/books";
import { Carousel } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { GalleryDialog } from "@/components/ui/gallery-dialog";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=400&auto=format&fit=crop";

const showFallbackCover = (event: SyntheticEvent<HTMLImageElement>) => {
  const img = event.currentTarget;
  if (img.src !== FALLBACK_COVER) img.src = FALLBACK_COVER;
};

const StarRating = ({ rating }: { rating: number }) => (
  <div className="flex items-center gap-2">
    <div className="flex items-center" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => {
        const fillPercentage = Math.max(0, Math.min(100, (rating - star + 1) * 100));
        return (
          <div key={star} className="relative mr-1 h-5 w-5 text-muted-foreground">
            <Star className="absolute left-0 top-0 h-5 w-5" />
            <div className="absolute left-0 top-0 h-full overflow-hidden text-yellow-500" style={{ width: `${fillPercentage}%` }}>
              <Star className="h-5 w-5 fill-current" />
            </div>
          </div>
        );
      })}
    </div>
    <span className="text-sm font-medium text-muted-foreground">
      {rating.toFixed(1)}/5<span className="sr-only"> stars</span>
    </span>
  </div>
);

// Opaque, so neighbouring shelf pieces can overlap without a darker seam.
const shelfBackground =
  "linear-gradient(to bottom, color-mix(in srgb, hsl(var(--muted-foreground)) 28%, hsl(var(--background))), color-mix(in srgb, hsl(var(--muted-foreground)) 42%, hsl(var(--background))))";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Strongest tilt (degrees) at the cover's edges.
const MAX_TILT_X = 14;
const MAX_TILT_Y = 18;

/**
 * A book cover with a 3D tilt that follows the mouse, plus parallax: the
 * rating badge floats above the cover and a glare slides across it. Mouse
 * only (touch keeps a plain tap), and off with reduced motion.
 */
const BookCover = ({ book }: { book: Book }) => {
  const tiltRef = useRef<HTMLSpanElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const tilt = tiltRef.current;
    if (!tilt || event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const rect = tilt.getBoundingClientRect();
    // -0.5 … 0.5 from the cover's center.
    const px = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1) - 0.5;
    const py = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1) - 0.5;
    const rx = -py * MAX_TILT_X * 2;
    const ry = px * MAX_TILT_Y * 2;
    tilt.style.transitionDuration = "100ms";
    tilt.style.transform = `translateY(-6px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    // Glare position, read by the glare layer's gradient.
    tilt.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
    tilt.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
    // The shadow falls away from the raised side.
    if (imgRef.current) {
      imgRef.current.style.boxShadow = `${(6 - px * 24).toFixed(1)}px ${(18 + py * 10).toFixed(1)}px 26px -8px rgba(0,0,0,0.55)`;
    }
  };

  const onPointerLeave = () => {
    const tilt = tiltRef.current;
    if (!tilt) return;
    // Ease slowly back to rest.
    tilt.style.transitionDuration = "";
    tilt.style.transform = "";
    tilt.style.removeProperty("--gx");
    tilt.style.removeProperty("--gy");
    if (imgRef.current) imgRef.current.style.boxShadow = "";
  };

  return (
    <span
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="flex h-full w-full items-end justify-center"
      style={{ perspective: "700px" }}
    >
      <span
        ref={tiltRef}
        style={{ transformStyle: "preserve-3d" }}
        className={cn(
          "group/tilt relative inline-flex max-h-full origin-bottom",
          // Transform set inline while the mouse moves: quick then, slow easing back to rest.
          "transition-[transform] duration-500 ease-out",
          "motion-safe:group-focus-visible:-translate-y-1.5",
        )}
      >
        <img
          ref={imgRef}
          src={book.coverUrl}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={showFallbackCover}
          className={cn(
            "block max-h-40 w-auto max-w-full rounded-r-sm rounded-l-[2px] object-contain sm:max-h-48 xl:max-h-52",
            "shadow-[4px_6px_12px_-4px_rgba(0,0,0,0.45)] transition-shadow duration-300",
          )}
        />
        {/* Spine highlight, so a flat cover reads as a book. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-2 rounded-l-[2px] bg-gradient-to-r from-black/25 via-white/10 to-transparent"
        />
        {/* Glare that follows the mouse. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-r-sm rounded-l-[2px] opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover/tilt:opacity-100"
          style={{
            background:
              "radial-gradient(circle at var(--gx, 50%) var(--gy, 30%), rgba(255,255,255,0.85), rgba(255,255,255,0) 55%)",
          }}
        />
        {/* Rating badge floats above the cover (parallax). */}
        <span
          aria-hidden="true"
          className="absolute -right-2 -top-2 inline-flex items-center gap-0.5 rounded-full border border-border bg-background/95 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums shadow-md"
          style={{ transform: "translateZ(36px)" }}
        >
          <Star className="h-2.5 w-2.5 fill-yellow-500 text-yellow-500" />
          {book.rating.toFixed(1)}
        </span>
      </span>
    </span>
  );
};

/**
 * "Books I Enjoyed" as one sliding bookshelf: covers only, on a shelf that
 * scrolls with them (drag, swipe, wheel or the arrows). A cover opens a
 * full-screen view with the details, where Prev/Next (or the arrow keys)
 * browse the whole shelf. Titles, authors and descriptions also stay in the
 * page as visually hidden text, for screen readers and search engines.
 */
const BooksSection = () => {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const coverRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <section id="books" aria-labelledby="books-heading" className="py-20 bg-background relative z-10">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Carousel
          label="Books"
          size="xs"
          header={
            <div className="animate-fade-up">
              <h2 id="books-heading" className="text-3xl md:text-5xl font-bold mb-6">
                Books I Enjoyed
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">
                These are not all the books I've read, but a curated selection of books I truly enjoyed
                and learned from on my software engineering journey.
              </p>
            </div>
          }
        >
          {books.map((book, index) => (
            <div key={book.title} className="relative pt-10 pb-5">
              <button
                ref={(el) => {
                  coverRefs.current[index] = el;
                }}
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  setShown(index);
                  setOpen(true);
                }}
                className="group relative flex h-40 w-full items-end justify-center rounded-sm outline-none sm:h-48 xl:h-52 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                {/* Title tooltip (screen readers get the hidden label below instead). */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-9 left-1/2 z-20 w-max max-w-[11rem] -translate-x-1/2 translate-y-1 truncate rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                >
                  {book.title}
                </span>
                <BookCover book={book} />
                <span className="sr-only">
                  {book.title} by {book.author}, rated {book.rating.toFixed(1)} out of 5. Open details.
                </span>
              </button>
              <p className="sr-only">{book.description}</p>

              {/*
                This book's piece of the shelf. It reaches half the slider's
                gap on each side, so the pieces join into one board.
              */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-2.5 bottom-2 h-3 shadow-[0_8px_14px_-6px_rgba(0,0,0,0.35)] sm:-inset-x-3.5"
                style={{ background: shelfBackground }}
              />
            </div>
          ))}
        </Carousel>

        <GalleryDialog
          count={books.length}
          open={open}
          onOpenChange={setOpen}
          index={shown}
          onIndexChange={setShown}
          label="Books"
          title={(i) => books[i].title}
          onClosed={(i) => coverRefs.current[i]?.focus()}
          contentClassName="max-w-5xl flex min-h-full items-center"
        >
          {(i) => {
            const book = books[i];
            return (
              <div className="grid w-full items-center gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
                <div className="flex justify-center [perspective:1200px]">
                  <img
                    src={book.coverUrl}
                    alt={`Cover of ${book.title}`}
                    onError={showFallbackCover}
                    className="max-h-[42vh] w-auto rounded-r-md rounded-l-sm object-contain shadow-[14px_18px_36px_-10px_rgba(0,0,0,0.55)] motion-safe:[transform:rotateY(-10deg)] md:max-h-[62vh]"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Book {i + 1} of {books.length}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{book.title}</h3>
                  <p className="mt-2 text-lg font-medium text-primary">By {book.author}</p>
                  <div className="mt-5">
                    <StarRating rating={book.rating} />
                  </div>
                  <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{book.description}</p>
                  <p className="mt-8 hidden text-sm text-muted-foreground md:block">
                    Use <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-xs">←</kbd>{" "}
                    <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-xs">→</kbd> to browse the shelf.
                  </p>
                </div>
              </div>
            );
          }}
        </GalleryDialog>
      </div>
    </section>
  );
};

export default BooksSection;

"use client";

import { useRef, useState, type SyntheticEvent } from "react";
import { Star } from "lucide-react";
import { books } from "@/data/books";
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

/**
 * "Books I Enjoyed" as a bookshelf: covers only, standing on shelves. A cover
 * opens a full-screen view with the details, where Prev/Next (or the arrow
 * keys) browse the whole shelf. Titles, authors and descriptions also stay in
 * the page as visually hidden text, for screen readers and search engines.
 */
const BooksSection = () => {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const coverRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <section id="books" aria-labelledby="books-heading" className="py-20 bg-background relative z-10">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 sm:mb-14 animate-fade-up">
          <h2 id="books-heading" className="text-3xl md:text-5xl font-bold mb-6">
            Books I Enjoyed
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">
            These are not all the books I've read, but a curated selection of books I truly enjoyed and
            learned from on my software engineering journey.
          </p>
        </div>

        {/*
          Each book carries its own piece of shelf, so the pieces join into one
          board per row. 12 books fill every row at 4 and 6 per row.
        */}
        <ul className="flex flex-wrap [perspective:1200px]">
          {books.map((book, index) => (
            <li
              key={book.title}
              className="relative w-1/4 px-1.5 pt-5 pb-5 sm:px-4 sm:pt-9 lg:w-1/6"
            >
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
                className="group relative mx-auto flex h-28 w-full items-end justify-center rounded-sm outline-none sm:h-44 lg:h-44 xl:h-48 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                {/* Title tooltip (screen readers get the hidden label below instead). */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-9 left-1/2 z-20 w-max max-w-[11rem] -translate-x-1/2 translate-y-1 truncate rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                >
                  {book.title}
                </span>

                <span className="relative inline-flex max-h-full origin-bottom transition-[transform,rotate] duration-300 ease-out motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:[rotate:y_-14deg] motion-safe:group-focus-visible:-translate-y-2">
                  <img
                    src={book.coverUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={showFallbackCover}
                    className="block max-h-28 w-auto max-w-full rounded-r-sm rounded-l-[2px] object-contain shadow-[4px_6px_12px_-4px_rgba(0,0,0,0.45)] transition-shadow duration-300 group-hover:shadow-[10px_14px_24px_-6px_rgba(0,0,0,0.5)] sm:max-h-44 xl:max-h-48"
                  />
                  {/* Spine highlight, so a flat cover reads as a book. */}
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-2 rounded-l-[2px] bg-gradient-to-r from-black/25 via-white/10 to-transparent" />
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -top-1.5 inline-flex items-center gap-0.5 rounded-full border border-border bg-background/95 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums shadow-sm"
                  >
                    <Star className="h-2.5 w-2.5 fill-yellow-500 text-yellow-500" />
                    {book.rating.toFixed(1)}
                  </span>
                </span>
                <span className="sr-only">
                  {book.title} by {book.author}, rated {book.rating.toFixed(1)} out of 5. Open details.
                </span>
              </button>
              <p className="sr-only">{book.description}</p>

              {/* This book's piece of the shelf board. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-2 h-3 bg-gradient-to-b from-muted-foreground/25 to-muted-foreground/40 shadow-[0_8px_14px_-6px_rgba(0,0,0,0.35)]"
              />
            </li>
          ))}
        </ul>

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

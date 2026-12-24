import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import Markdown from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import type { PortfolioItem, PortfolioSection } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

interface SectionAppProps {
  section: PortfolioSection;
  /** Images of the item at the same index, as paths under /public. */
  images?: string[][];
  /** Shape of the images in the list. */
  thumbnailClassName?: string;
}

const linkClass = "underline underline-offset-4 hover:no-underline";

const ItemLink = ({ url, label }: { url: string; label: string }) => (
  <a
    href={url}
    {...(!url.startsWith("mailto:") && { target: "_blank", rel: "noopener noreferrer" })}
    className={cn(linkClass, "inline-flex items-center gap-1.5 text-sm font-medium")}
  >
    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    Open
    <span className="sr-only"> {label}</span>
  </a>
);

const Gallery = ({ images, title }: { images: string[]; title: string }) => {
  const [index, setIndex] = useState(0);
  const go = (step: number) => setIndex((index + step + images.length) % images.length);
  return (
    <div>
      <img
        src={images[index]}
        alt={images.length > 1 ? `${title}, screenshot ${index + 1} of ${images.length}` : `Screenshot of ${title}`}
        draggable={false}
        className="aspect-[16/10] w-full rounded-md border border-border bg-muted object-contain"
      />
      {images.length > 1 && (
        <div className="mt-2 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={() => go(-1)} aria-label="Previous screenshot">
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span className="font-mono text-sm tabular-nums text-muted-foreground" aria-live="polite">
            {index + 1} / {images.length}
          </span>
          <Button variant="outline" size="sm" onClick={() => go(1)} aria-label="Next screenshot">
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
};

const ItemDetails = ({ item, images, onBack }: { item: PortfolioItem; images: string[]; onBack: () => void }) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <article className="h-full overflow-y-auto overscroll-contain p-4 sm:p-6">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-3 mb-2">
        <ArrowLeft aria-hidden="true" />
        Back
      </Button>
      <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        {item.title}
      </h3>
      {item.meta && <p className="mt-1 text-sm text-muted-foreground">{item.meta}</p>}
      <p className="mt-3 leading-relaxed">{item.summary}</p>
      {item.url && (
        <p className="mt-3">
          <ItemLink url={item.url} label={item.title} />
        </p>
      )}
      {images.length > 0 && (
        <div className="mt-5">
          <Gallery images={images} title={item.title} />
        </div>
      )}
      {item.body && <Markdown text={item.body} className="mt-5 leading-relaxed text-muted-foreground" />}
      {item.story && (
        <section className="mt-6 border-t border-border pt-5">
          <h4 className="mb-2 font-semibold">The story</h4>
          <Markdown text={item.story} className="leading-relaxed text-muted-foreground" />
        </section>
      )}
    </article>
  );
};

/**
 * Shows any section of the catalog: a list of its items, and a page for each
 * item that has more to say than fits in the list.
 */
const SectionApp = ({ section, images = [], thumbnailClassName }: SectionAppProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // Where to return to when coming back from an item.
  const returnTo = useRef<{ index: number; scrollTop: number } | null>(null);

  useEffect(() => {
    if (openIndex !== null || !returnTo.current || !listRef.current) return;
    const { index, scrollTop } = returnTo.current;
    listRef.current.scrollTop = scrollTop;
    listRef.current.querySelector<HTMLElement>(`[data-index="${index}"]`)?.focus({ preventScroll: true });
    returnTo.current = null;
  }, [openIndex]);

  if (openIndex !== null) {
    return (
      <ItemDetails
        item={section.items[openIndex]}
        images={images[openIndex] ?? []}
        onBack={() => setOpenIndex(null)}
      />
    );
  }

  return (
    <div ref={listRef} className="h-full overflow-y-auto overscroll-contain p-3 sm:p-4">
      {section.note && <p className="px-2 pb-3 text-sm text-muted-foreground">{section.note}</p>}
      <ul className="space-y-1">
        {section.items.map((item, index) => {
          const thumbnail = images[index]?.[0];
          const text = (
            <>
              {thumbnail && (
                <img
                  src={thumbnail}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  className={cn("w-24 shrink-0 rounded border border-border object-cover sm:w-32", thumbnailClassName)}
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{item.title}</span>
                {item.meta && <span className="block text-xs text-muted-foreground">{item.meta}</span>}
                <span className="mt-1 block break-words text-sm text-muted-foreground">{item.summary}</span>
              </span>
            </>
          );
          return (
            <li key={item.id}>
              {item.body || item.story ? (
                <button
                  type="button"
                  data-index={index}
                  onClick={() => {
                    returnTo.current = { index, scrollTop: listRef.current?.scrollTop ?? 0 };
                    setOpenIndex(index);
                  }}
                  className="flex w-full items-start gap-4 rounded-md p-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  {text}
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              ) : (
                <div className="flex items-start gap-4 rounded-md p-2">
                  {text}
                  {item.url && <ItemLink url={item.url} label={item.title} />}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SectionApp;

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import modes, { type Mode } from "@/data/modes";
import { cn } from "@/lib/utils";

/**
 * Shows visitors who only scroll that this page is one of several modes. The
 * navbar menu lists the same ones.
 */

// The mode this section is in.
const CURRENT = "/";

const cardClass = "flex h-full flex-col overflow-hidden rounded-xl border bg-card";

const Preview = ({ id, theme, className }: { id: string; theme: "light" | "dark"; className: string }) => (
  <img
    src={`/images/modes/${id}-${theme}.webp`}
    alt=""
    width={640}
    height={400}
    // Lazy also keeps the hidden theme's image from being downloaded.
    loading="lazy"
    decoding="async"
    className={cn("aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]", className)}
  />
);

const CardBody = ({ mode: { id, label, description, icon: Icon }, current }: { mode: Mode; current?: boolean }) => (
  <>
    <div className="overflow-hidden border-b border-border bg-muted">
      <Preview id={id} theme="dark" className="light:hidden" />
      <Preview id={id} theme="light" className="hidden light:block" />
    </div>
    <div className="flex flex-1 flex-col p-3 sm:p-4">
      <h3 className="flex items-center gap-2 font-semibold">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          {label}
          <span className="sr-only sm:not-sr-only"> mode</span>
        </span>
        {!current && (
          <ArrowRight
            className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
            aria-hidden="true"
          />
        )}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      {current && <p className="mt-auto pt-2 text-xs font-semibold text-primary">You&apos;re here</p>}
    </div>
  </>
);

const ModesSection = () => (
  <section id="modes" aria-labelledby="modes-heading" className="py-20">
    <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mb-12 animate-fade-up">
        <h2 id="modes-heading" className="text-3xl md:text-5xl font-bold mb-6">
          {modes.length} Ways to Explore
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl">
          This page is only one of them. Pick another mode here, or switch any time from the menu at the top.
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {modes.map((mode) => (
          <li key={mode.id}>
            {mode.path === CURRENT ? (
              <div className={cn(cardClass, "border-primary/60")}>
                <CardBody mode={mode} current />
              </div>
            ) : (
              <Link
                href={mode.path}
                // Seven modes on screen at once: load the one that's picked.
                prefetch={false}
                className={cn(
                  cardClass,
                  "group border-border transition-fast hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                )}
              >
                <CardBody mode={mode} />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default ModesSection;

"use client";

import { Suspense, useEffect, useId, useMemo, useRef, useState, type FocusEvent, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { ReadLabel } from "@/components/blog/ReadStatus";
import { badgeVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useReadPosts } from "@/hooks/use-read-posts";
import { cn } from "@/lib/utils";

const POSTS_PER_PAGE = 6;
const URL_DELAY_MS = 300;

const LANGUAGES = [
  { value: "ar", label: "العربية" },
  { value: "en", label: "English" },
] as const;

const READ_FILTERS = [
  { value: "", label: "All articles" },
  { value: "unread", label: "Not read" },
  { value: "read", label: "Read" },
] as const;

export interface BlogListPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  dateLabel: string;
  readTime: string;
  tags: string[];
}

interface Filters {
  q: string;
  tag: string;
  lang: string;
  /** "read", "unread" or empty for all. */
  status: string;
  page: number;
}

const NO_FILTERS: Filters = { q: "", tag: "", lang: "", status: "", page: 1 };

/** Folds case, accents and Arabic spelling variants (أ/ا, ى/ي, ة/ه), so "إزاي" finds "ازاى". */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\p{M}\u0640]/gu, "")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();

const languageOf = (post: BlogListPost) => (/\p{Script=Arabic}/u.test(post.title) ? "ar" : "en");

/** The filters live in the URL, so a filtered list can be shared and survives the back button. */
const BlogList = ({ posts }: { posts: BlogListPost[] }) => (
  // The fallback is what gets prerendered: the full first page, not an empty box.
  <Suspense fallback={<BlogListView posts={posts} filters={NO_FILTERS} />}>
    <BlogListFromUrl posts={posts} />
  </Suspense>
);

const BlogListFromUrl = ({ posts }: { posts: BlogListPost[] }) => {
  const params = useSearchParams();
  const status = params.get("status") ?? "";
  const filters: Filters = {
    q: params.get("q") ?? "",
    tag: params.get("tag") ?? "",
    lang: params.get("lang") ?? "",
    status: READ_FILTERS.some(({ value }) => value === status) ? status : "",
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
  };
  return <BlogListView posts={posts} filters={filters} />;
};

const writeUrl = ({ q, tag, lang, status, page }: Filters, method: "pushState" | "replaceState") => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (tag) params.set("tag", tag);
  if (lang) params.set("lang", lang);
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  window.history[method](null, "", search ? `?${search}` : window.location.pathname);
};

const BlogListView = ({ posts, filters }: { posts: BlogListPost[]; filters: Filters }) => {
  const { q: urlQuery, tag, lang, status } = filters;
  const readPosts = useReadPosts();
  // Counted from the posts on the site: storage may hold ones that are gone.
  const readCount = posts.filter((post) => readPosts.has(post.slug)).length;
  // The input filters right away; the URL follows once typing pauses.
  const [query, setQuery] = useState(urlQuery);
  const writtenQuery = useRef(urlQuery);
  const resultsRef = useRef<HTMLParagraphElement>(null);
  const trimmedQuery = query.trim();

  // The URL changed from outside the input: back, forward, or the navbar's Blog link.
  useEffect(() => {
    if (urlQuery === writtenQuery.current) return;
    writtenQuery.current = urlQuery;
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (trimmedQuery === urlQuery) return;
    const timer = setTimeout(() => {
      writtenQuery.current = trimmedQuery;
      writeUrl({ q: trimmedQuery, tag, lang, status, page: 1 }, "replaceState");
    }, URL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [trimmedQuery, urlQuery, tag, lang, status]);

  const searchTexts = useMemo(
    () => posts.map((post) => normalize([post.title, post.description, ...post.tags].join(" "))),
    [posts],
  );

  // Most tags belong to a single post, so only shared ones are listed. The rest
  // are still clickable on their posts.
  const commonTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const name of new Set(post.tags)) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts]
      .filter(([, count]) => count > 1)
      .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))
      .map(([name]) => name);
  }, [posts]);
  const tagOptions = tag && !commonTags.includes(tag) ? [...commonTags, tag] : commonTags;

  // Pointless until there are posts in both languages.
  const hasBothLanguages = new Set(posts.map(languageOf)).size > 1;

  const words = normalize(query).split(/\s+/).filter(Boolean);
  const matches = posts.filter(
    (post, index) =>
      (!tag || post.tags.includes(tag)) &&
      (!lang || languageOf(post) === lang) &&
      (!status || readPosts.has(post.slug) === (status === "read")) &&
      words.every((word) => searchTexts[index].includes(word)),
  );

  const pageCount = Math.max(1, Math.ceil(matches.length / POSTS_PER_PAGE));
  const page = trimmedQuery === urlQuery ? Math.min(filters.page, pageCount) : 1;
  const visible = matches.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const visibleSlugs = new Set(visible.map((post) => post.slug));
  const isFiltered = Boolean(trimmedQuery || tag || lang || status);
  // Named next to the result count, since the panel that sets them is usually closed.
  const activeFilters = [
    tag,
    LANGUAGES.find(({ value }) => value === lang)?.label,
    status && READ_FILTERS.find(({ value }) => value === status)?.label,
  ].filter(Boolean);

  const update = (changes: Partial<Filters>) => {
    const next = { q: trimmedQuery, tag, lang, status, page: 1, ...changes };
    writtenQuery.current = next.q;
    setQuery(next.q);
    writeUrl(next, "pushState");
  };

  // The control just used may be far down the page, disabled or gone.
  const goToResults = () => {
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      <div className="relative mb-6 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            dir="auto"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search articles"
            aria-label="Search articles"
            className="h-11 w-full rounded-md border border-input bg-card px-10 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <FilterPanel activeCount={activeFilters.length}>
          <FilterGroup label="Read status">
            {READ_FILTERS.map(({ value, label }) => (
              <FilterChip key={label} active={status === value} onClick={() => update({ status: value })}>
                {label}
              </FilterChip>
            ))}
          </FilterGroup>

          {hasBothLanguages && (
            <FilterGroup label="Language">
              <FilterChip active={!lang} onClick={() => update({ lang: "" })}>
                All languages
              </FilterChip>
              {LANGUAGES.map(({ value, label }) => (
                <FilterChip key={value} active={lang === value} onClick={() => update({ lang: value })}>
                  <span lang={value}>{label}</span>
                </FilterChip>
              ))}
            </FilterGroup>
          )}

          {tagOptions.length > 0 && (
            <FilterGroup label="Topic">
              <FilterChip active={!tag} onClick={() => update({ tag: "" })}>
                All topics
              </FilterChip>
              {tagOptions.map((name) => (
                <FilterChip key={name} active={tag === name} onClick={() => update({ tag: tag === name ? "" : name })}>
                  {name}
                </FilterChip>
              ))}
            </FilterGroup>
          )}
        </FilterPanel>
      </div>

      <div className="mb-8 flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border pb-3 text-sm text-muted-foreground">
        <p ref={resultsRef} tabIndex={-1} role="status" className="scroll-mt-4 outline-none">
          {matches.length} {matches.length === 1 ? "article" : "articles"}
          {activeFilters.map((name) => ` · ${name}`)}
          {pageCount > 1 && ` · page ${page} of ${pageCount}`}
        </p>
        <div className="flex min-h-9 items-center gap-2">
          <p className="tabular-nums">
            You&apos;ve read {readCount} of {posts.length}
          </p>
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                update(NO_FILTERS);
                goToResults();
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {matches.length === 0 && (
        <p className="text-muted-foreground">
          {status === "read" && readCount === 0
            ? "You haven't marked any articles as read yet."
            : status === "unread" && readCount === posts.length
              ? "You've read every article."
              : "No articles match your search."}
        </p>
      )}

      {/* Every post stays in the HTML, so crawlers find the links on later pages too. */}
      <ul className="divide-y divide-border">
        {posts.map((post) => (
          <li
            key={post.slug}
            hidden={!visibleSlugs.has(post.slug)}
            className={cn("py-8", post === visible[0] && "pt-0")}
          >
            <p className="mb-2 text-sm text-muted-foreground">
              <time dateTime={post.date}>{post.dateLabel}</time> · {post.readTime}
              <ReadLabel slug={post.slug} />
            </p>
            <h2 dir="auto" className="mb-2 text-xl font-semibold md:text-2xl">
              <Link href={`/blog/${post.slug}/`} className="underline-offset-4 hover:underline">
                {post.title}
              </Link>
            </h2>
            <p dir="auto" className="leading-relaxed text-muted-foreground">{post.description}</p>
            {post.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {post.tags.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-label={`Show articles tagged ${name}`}
                    className={cn(
                      badgeVariants({ variant: tag === name ? "default" : "secondary" }),
                      "hover:bg-primary hover:text-primary-foreground",
                    )}
                    onClick={() => {
                      update({ tag: name });
                      goToResults();
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>

      {pageCount > 1 && (
        <nav aria-label="Blog pages" className="mt-8 flex items-center justify-between gap-4 border-t border-border pt-6">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => {
              update({ page: page - 1 });
              goToResults();
            }}
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <span className="text-sm tabular-nums text-muted-foreground">
            {page} / {pageCount}
          </span>
          <Button
            variant="outline"
            disabled={page === pageCount}
            onClick={() => {
              update({ page: page + 1 });
              goToResults();
            }}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </>
  );
};

/** The "Filters" button beside the search and the panel it opens. Stays open while filters are picked. */
const FilterPanel = ({ activeCount, children }: { activeCount: number; children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Tabbing past the last filter closes the panel, so it never covers the focused element.
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    // Positioned from sm up only: on phones the panel spans the whole search row.
    <div ref={wrapperRef} onBlur={onBlur} className="shrink-0 sm:relative">
      <Button
        ref={buttonRef}
        variant="outline"
        className="h-11 bg-card"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen(!open)}
      >
        <SlidersHorizontal aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs tabular-nums text-primary-foreground">
            {activeCount}
            <span className="sr-only"> active</span>
          </span>
        )}
      </Button>
      {open && (
        <div
          id={panelId}
          role="group"
          aria-label="Filters"
          className="absolute inset-x-0 top-full z-20 mt-2 space-y-5 rounded-md border border-border bg-popover p-4 text-popover-foreground shadow-lg motion-safe:animate-in motion-safe:fade-in-0 sm:left-auto sm:w-96"
        >
          {children}
        </div>
      )}
    </div>
  );
};

const FilterGroup = ({ label, children }: { label: string; children: ReactNode }) => {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId}>
      <p id={labelId} className="mb-2 text-sm font-medium">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
};

const FilterChip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      "rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-accent",
    )}
  >
    {children}
  </button>
);

export default BlogList;

"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Clock, Github, GraduationCap, Linkedin, MapPin, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";
import { lastUpdatedYear, profile, quickFacts, yearsOfExperience } from "@/data/profile";

/**
 * "At a Glance" as a bento grid: each tile shows its fact as a small visual.
 * Each fact's label is an <h3> and its full text from `quickFacts` stays
 * word for word in the paragraph under it; the visuals are aria-hidden
 * decoration.
 */

const fact = (label: string) => quickFacts.find((f) => f.label === label);

// ---------- Live local time (client only, so the static HTML never goes stale) ----------

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Africa/Cairo",
  timeZoneName: "shortOffset",
});

const readLocalTime = () => {
  const parts = timeFormat.formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("hour")}:${get("minute")} ${get("timeZoneName")}`;
};
const subscribeToClock = (onChange: () => void) => {
  const id = window.setInterval(onChange, 10_000);
  return () => window.clearInterval(id);
};

const useLocalTime = () => useSyncExternalStore(subscribeToClock, readLocalTime, () => null);

// ---------- Tile shell: spotlight that follows the cursor ----------

const onSpotlightMove = (event: PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - rect.top}px`);
};

const spotlight: CSSProperties = {
  background:
    "radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), hsl(var(--primary) / 0.10), transparent 60%)",
};

const Tile = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div
    onPointerMove={onSpotlightMove}
    className={cn(
      "group relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 card-elevated",
      "transition-colors duration-300 hover:border-primary/40",
      className,
    )}
  >
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style={spotlight}
    />
    <div className="relative flex h-full flex-col">{children}</div>
  </div>
);

const Label = ({ children }: { children: ReactNode }) => (
  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{children}</h3>
);

// ---------- Tiles ----------

const RoleTile = () => {
  const role = fact("Role");
  return (
    <Tile className="col-span-2">
      <div className="flex h-full flex-row items-center gap-4 sm:gap-6">
        <div className="relative w-20 shrink-0 sm:w-36 xl:w-40">
          <img
            src={profile.image}
            alt=""
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full rounded-2xl border border-border object-cover shadow-sm transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-2 -right-2 hidden rounded-full sm:block border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-muted-foreground shadow-sm"
          >
            @{profile.handle}
          </span>
        </div>
        <div>
          <Label>{role?.label}</Label>
          <p className="mt-1.5 text-2xl font-bold leading-tight sm:mt-2 sm:text-3xl lg:text-[2rem] xl:text-4xl">{role?.value}</p>
          <p aria-hidden="true" className="mt-2 font-mono text-xs text-muted-foreground sm:mt-3 sm:text-sm">
            <span className="text-primary">{"// "}</span>building fast, accessible web apps
          </p>
        </div>
      </div>
    </Tile>
  );
};

const ExperienceTile = ({ inView }: { inView: boolean }) => {
  const experience = fact("Experience");
  const start = 2014;
  const now = Number(lastUpdatedYear);
  const proStart = 2022;
  const proAt = ((proStart - start) / (now - start)) * 100;
  return (
    <Tile>
      <Label>{experience?.label}</Label>
      <div aria-hidden="true" className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-4xl font-bold tabular-nums leading-none sm:text-5xl">{yearsOfExperience}+</span>
        <span className="text-xs text-muted-foreground sm:text-sm">years pro</span>
      </div>
      {/* 2014 → now, darker from the first full-time role on. */}
      <div aria-hidden="true" className="mt-5">
        <div className="relative h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "absolute inset-0 flex origin-left transition-transform duration-1000 ease-out",
              !inView && "motion-safe:scale-x-0",
            )}
          >
            <div className="h-full bg-primary/45" style={{ width: `${proAt}%` }} />
            <div className="h-full flex-1 bg-primary" />
          </div>
        </div>
        <div className="relative mt-1.5 h-4 font-mono text-[11px] text-muted-foreground">
          <span className="absolute left-0">{start}</span>
          <span className="absolute -translate-x-1/2" style={{ left: `${proAt}%` }}>
            {proStart}
          </span>
          <span className="absolute right-0">now</span>
        </div>
      </div>
      <p className="mt-auto pt-4 text-xs leading-snug text-muted-foreground sm:text-sm">{experience?.value}</p>
    </Tile>
  );
};

const CommunityTile = () => {
  const community = fact("Community");
  const followers = community?.value.match(/\d+K\+/)?.[0];
  const badges = [
    { icon: Linkedin, name: "LinkedIn" },
    { icon: Youtube, name: "YouTube" },
    { icon: GraduationCap, name: "Instructor" },
    { icon: Github, name: "Open source" },
  ];
  return (
    <Tile>
      <Label>{community?.label}</Label>
      <div aria-hidden="true" className="mt-3">
        <span className="text-4xl font-bold tabular-nums leading-none sm:text-5xl">{followers}</span>
        <span className="block text-xs text-muted-foreground sm:ml-2 sm:inline sm:text-sm">followers</span>
      </div>
      <div aria-hidden="true" className="mt-4 flex gap-1.5 sm:gap-2">
        {badges.map(({ icon: Icon, name }, i) => (
          <span
            key={name}
            title={name}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 sm:h-9 sm:w-9 text-primary transition-transform duration-300 group-hover:-translate-y-0.5"
            style={{ transitionDelay: `${i * 50}ms` }}
          >
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
        ))}
      </div>
      <p className="mt-auto pt-4 text-xs leading-snug text-muted-foreground sm:text-sm">{community?.value}</p>
    </Tile>
  );
};

const stackIcons: Record<string, string> = {
  React: "react.png",
  "Next.js": "nextjs.svg",
  TypeScript: "typescript.svg",
  "Tailwind CSS": "tailwind-css.svg",
  "Node.js": "nodejs.svg",
};

const StackTile = () => {
  const stack = fact("Core stack");
  const names = stack?.value.split(",").map((s) => s.trim()) ?? [];
  return (
    <Tile className="col-span-2 lg:col-span-1">
      <div className="flex h-full flex-col gap-5 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start lg:justify-start">
        <div className="lg:order-2 lg:mt-auto">
          <Label>{stack?.label}</Label>
          <p className="mt-2 text-lg font-semibold leading-snug">{stack?.value}</p>
        </div>
        {/* Overlapping logo chips. */}
        <div aria-hidden="true" className="flex shrink-0 pl-2.5 lg:order-1">
          {names.map((name, i) =>
            stackIcons[name] ? (
              <span
                key={name}
                title={name}
                className="-ml-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background shadow-sm sm:h-12 sm:w-12 lg:h-10 lg:w-10"
                style={{ zIndex: names.length - i }}
              >
                <img
                  src={`/images/skills/${stackIcons[name]}`}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  decoding="async"
                  className="h-6 w-6 object-contain"
                />
              </span>
            ) : null,
          )}
        </div>
      </div>
    </Tile>
  );
};

// ---------- Map: Egypt as the hub, arcs to the countries of past teams ----------

// Equirectangular crop: longitude 26°E–80°E, latitude 34°N–8°N, inside a
// padded box so the arcs and labels never touch the edges.
const W = 560;
const H = 300;
const PAD = { x: 40, top: 70, bottom: 30 };
const project = (lon: number, lat: number) => ({
  x: PAD.x + ((lon - 26) / 54) * (W - 2 * PAD.x),
  y: PAD.top + ((34 - lat) / 26) * (H - PAD.top - PAD.bottom),
});

const hub = { name: "Egypt", ...project(31.24, 30.04), dx: 0, dy: 30, anchor: "middle" as const };
const places = [
  { name: "Saudi Arabia", ...project(46.68, 24.71), dx: -8, dy: 26, anchor: "middle" as const },
  { name: "Qatar", ...project(51.53, 25.29), dx: 0, dy: -14, anchor: "middle" as const },
  { name: "UAE", ...project(55.27, 25.2), dx: 6, dy: 26, anchor: "start" as const },
  { name: "India", ...project(77.59, 12.97), dx: -14, dy: 6, anchor: "end" as const },
];

const arcPath = (to: { x: number; y: number }) => {
  const dist = Math.hypot(to.x - hub.x, to.y - hub.y);
  const cx = (hub.x + to.x) / 2;
  const cy = Math.max(Math.min(hub.y, to.y) - dist * 0.22, 8);
  return `M ${hub.x} ${hub.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
};

const TeamsMap = ({ inView }: { inView: boolean }) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    aria-hidden="true"
    className="h-auto w-full text-primary"
    preserveAspectRatio="xMidYMid meet"
  >
    <defs>
      <pattern id="facts-dots" width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="7" cy="7" r="1.3" className="fill-muted-foreground/30" />
      </pattern>
      <radialGradient id="facts-fade" cx="45%" cy="45%" r="65%">
        <stop offset="0%" stopColor="#fff" />
        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <mask id="facts-mask">
        <rect width={W} height={H} fill="url(#facts-fade)" />
      </mask>
    </defs>
    <rect width={W} height={H} fill="url(#facts-dots)" mask="url(#facts-mask)" />

    {places.map((place, i) => (
      <path
        key={place.name}
        d={arcPath(place)}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="1"
        pathLength={1}
        className={cn(
          "opacity-25 transition-[stroke-dashoffset] duration-1000 ease-out",
          inView ? "[stroke-dashoffset:0]" : "motion-safe:[stroke-dashoffset:1]",
        )}
        style={{ transitionDelay: `${200 + i * 150}ms` }}
      />
    ))}

    {places.map((place) => (
      <g key={place.name}>
        <circle cx={place.x} cy={place.y} r="5" className="fill-card" stroke="currentColor" strokeWidth="2" />
        <text
          x={place.x + place.dx}
          y={place.y + place.dy}
          textAnchor={place.anchor}
          // A card-colored outline behind the letters keeps names readable
          // where an arc or the dot grid runs under them.
          className="fill-foreground stroke-card text-[17px] font-bold [paint-order:stroke] [stroke-linejoin:round] [stroke-width:5px]"
        >
          {place.name}
        </text>
      </g>
    ))}

    {/* Hub: a pulsing pin on Egypt. */}
    <circle cx={hub.x} cy={hub.y} r="14" className="fill-primary/15 motion-safe:animate-pulse" />
    <circle cx={hub.x} cy={hub.y} r="6.5" className="fill-primary" />
    <text
      x={hub.x + hub.dx}
      y={hub.y + hub.dy}
      textAnchor={hub.anchor}
      className="fill-foreground stroke-card text-[18px] font-bold [paint-order:stroke] [stroke-linejoin:round] [stroke-width:5px]"
    >
      {hub.name}
    </text>
  </svg>
);

const PlaceTile = ({ inView }: { inView: boolean }) => {
  const based = fact("Based in");
  const teams = fact("Teams I've worked with");
  const languages = fact("Languages");
  const time = useLocalTime();
  return (
    <Tile className="col-span-2 lg:col-span-3">
      <div className="grid h-full items-center gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-6">
          <div>
            <Label>{based?.label}</Label>
            <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
              <MapPin className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              {based?.value}
            </p>
            <p
              aria-hidden="true"
              className={cn(
                "mt-3 inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1.5 font-mono text-sm transition-opacity duration-300",
                time ? "opacity-100" : "opacity-0",
              )}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              {time ?? "00:00 GMT+2"} local time
            </p>
          </div>
          <div>
            <Label>{teams?.label}</Label>
            <p className="mt-2 leading-snug">{teams?.value}</p>
          </div>
          <div>
            <Label>{languages?.label}</Label>
            <p className="mt-2 leading-snug">{languages?.value}</p>
          </div>
        </div>
        <TeamsMap inView={inView} />
      </div>
    </Tile>
  );
};

// ---------- Section ----------

const QuickFactsSection = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // Play the bar and arc animations once, when the grid scrolls into view.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="facts" aria-labelledby="facts-heading" className="py-16 sm:py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12">
          <h2 id="facts-heading" className="text-3xl md:text-5xl font-bold mb-6">
            At a Glance
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">The essentials, in one place</p>
        </div>

        <div ref={gridRef} className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          <RoleTile />
          <ExperienceTile inView={inView} />
          <CommunityTile />
          <PlaceTile inView={inView} />
          <StackTile />
        </div>
      </div>
    </section>
  );
};

export default QuickFactsSection;

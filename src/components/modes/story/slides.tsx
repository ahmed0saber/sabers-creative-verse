import type { ReactNode } from "react";
import articles from "@/data/articles";
import { books } from "@/data/books";
import buildYourOwnXProjects from "@/data/build-x-projects";
import certifications from "@/data/certifications";
import education from "@/data/education";
import experience from "@/data/experience";
import games from "@/data/games";
import journey from "@/data/journey";
import openSourceProjects from "@/data/opensource-projects";
import { experienceLabel, profile, quickFacts } from "@/data/profile";
import projects from "@/data/projects";
import skillsCategories from "@/data/skills";
import socialPlatforms from "@/data/social-platforms";
import youtubeContent from "@/data/youtube-content";
import { slugify } from "@/lib/slugify";
import { cn } from "@/lib/utils";

/**
 * The slides of Story mode: one or more for every section of the portfolio,
 * in the order they are shown. The FAQ has none: it repeats the others.
 *
 * Slides are for looking at, so nothing in them is clickable, and each is a
 * summary that fits one phone screen without scrolling.
 */
export interface StorySlide {
  /** Also the address of the slide: /story/#<id>. */
  id: string;
  title: string;
  /** How long the slide stays up on autoplay. */
  seconds: number;
  /** Images to load ahead of time. */
  images?: string[];
  content: ReactNode;
}

const MAX_TAGS = 5;
const MAX_SKILLS = 4;
const MAX_SKILLS_ON_PHONES = 3;
const MAX_ARTICLES = 3;
const MAX_PLAYLISTS = 3;
const MAX_BOOKS = 8;

const Lead = ({ children }: { children: ReactNode }) => (
  <p className="text-lg leading-relaxed text-muted-foreground sm:text-2xl sm:leading-relaxed">{children}</p>
);

/** The first clause of a description, unless that's too short to say much. */
const inShort = (text: string) => text.match(/^.{30,}?(?=[,.] |\.?$)/)?.[0] ?? text;

/** "April 2022 - July 2024" → "2022 - 2024"; within one year, just the year. */
const years = (period: string) =>
  period.replace(/[A-Z][a-z]+ (?=\d{4})/g, "").replace(/^(\d{4}) - \1$/, "$1");

interface Row {
  title: string;
  meta?: string;
  text?: string;
}

/** Title on the left, short facts on the right, one line of text below. */
const Rows = ({ rows, textOnPhones = false }: { rows: Row[]; textOnPhones?: boolean }) => (
  <ul className="divide-y divide-border">
    {rows.map(({ title, meta, text }) => (
      <li key={title} className="py-1.5 sm:py-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-semibold sm:text-xl">{title}</span>
          {meta && <span className="text-sm text-muted-foreground sm:text-base">{meta}</span>}
        </div>
        {text && (
          <p className={cn("text-sm text-muted-foreground sm:block sm:text-base", !textOnPhones && "hidden")}>{text}</p>
        )}
      </li>
    ))}
  </ul>
);

const Screenshot = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <img
    src={src}
    alt={alt}
    draggable={false}
    className={cn("w-full rounded-lg border border-border object-cover shadow-lg", className)}
  />
);

const [currentJob] = experience;
const coreStack = quickFacts.find(({ label }) => label === "Core stack");
const { subscribers, totalViews, videosCount } = youtubeContent.channelStats;
const followers = socialPlatforms.find(({ name }) => name === "LinkedIn")?.followers;

const stats = [
  { value: experienceLabel, label: "of professional experience" },
  { value: experience.length, label: "teams worked with" },
  { value: followers, label: "LinkedIn followers" },
  { value: certifications.length, label: "certifications" },
];

const projectSlides: StorySlide[] = projects
  .filter((project) => !project.isCurrentSite)
  .map((project) => {
    const image = `/images/projects/${project.images[0]}`;
    return {
      id: slugify(project.title),
      title: project.title,
      seconds: 8,
      images: [image],
      content: (
        <div className="story-project grid items-center gap-4 md:grid-cols-2 md:gap-10">
          <div className="order-last space-y-5 md:order-first">
            <p className="text-sm text-muted-foreground sm:text-xl sm:leading-relaxed">{project.description}</p>
            <p className="hidden sm:block">{project.tags.slice(0, MAX_TAGS).join(", ")}</p>
          </div>
          <Screenshot src={image} alt={`Screenshot of ${project.title}`} className="aspect-[16/10] object-top" />
        </div>
      ),
    };
  });

const playlists = youtubeContent.videos.slice(0, MAX_PLAYLISTS);
const shownBooks = books.slice(0, MAX_BOOKS);
const contacts = ["Email", "LinkedIn", "GitHub"].flatMap((name) => {
  const platform = socialPlatforms.find((p) => p.name === name);
  return platform ? [{ title: name, text: platform.url.replace(/^(https:\/\/(www\.)?|mailto:)|\/$/g, "") }] : [];
});

export const slides: StorySlide[] = [
  {
    id: "intro",
    title: profile.name,
    seconds: 6,
    images: [profile.image],
    content: (
      <div className="flex flex-col-reverse items-start gap-5 sm:flex-row sm:items-center sm:gap-10">
        <Lead>
          {profile.jobTitle} based in {profile.country}. This is my portfolio as a short story.
        </Lead>
        <img
          src={profile.image}
          alt={profile.name}
          draggable={false}
          className="h-28 w-28 shrink-0 rounded-2xl border border-border object-cover shadow-lg sm:h-64 sm:w-64"
        />
      </div>
    ),
  },
  {
    id: "facts",
    title: "At a glance",
    seconds: 9,
    content: (
      <>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 sm:gap-x-10">
          {stats.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-muted-foreground sm:text-lg">{label}</dt>
              <dd className="text-3xl font-bold sm:text-5xl">{value}</dd>
            </div>
          ))}
        </dl>
        {coreStack && <p className="mt-6 font-medium sm:mt-10 sm:text-2xl">{coreStack.value}</p>}
      </>
    ),
  },
  {
    id: "journey",
    title: "How it started",
    seconds: 9,
    content: (
      <ol className="grid gap-x-10 gap-y-1.5 sm:grid-flow-col sm:grid-rows-5 sm:gap-y-4">
        {journey.milestones.map(({ year, title }) => (
          <li key={year} className="flex items-baseline gap-4 sm:text-xl">
            <span className="w-20 shrink-0 font-mono text-sm font-semibold sm:w-24 sm:text-base">{year}</span>
            <span className="text-muted-foreground">{title}</span>
          </li>
        ))}
      </ol>
    ),
  },
  {
    id: "current-job",
    title: "What I do now",
    seconds: 10,
    content: (
      <>
        <p className="text-lg font-semibold sm:text-2xl">
          {currentJob.title} at {currentJob.company}
        </p>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">
          {currentJob.period.map(years).join(", ")} · {currentJob.location}
        </p>
        <p className="mt-4 leading-relaxed text-muted-foreground sm:text-2xl sm:leading-relaxed">
          {currentJob.description}
        </p>
      </>
    ),
  },
  {
    id: "experience",
    title: "Where I've worked",
    seconds: 9,
    content: (
      <Rows
        textOnPhones
        rows={experience.map((job) => ({
          title: job.company,
          meta: job.period.map(years).join(", "),
          text: job.title,
        }))}
      />
    ),
  },
  ...projectSlides,
  {
    id: "skills",
    title: "What I work with",
    seconds: 9,
    images: skillsCategories.flatMap(({ skills }) =>
      skills.slice(0, MAX_SKILLS).map(({ icon }) => `/images/skills/${icon}`),
    ),
    content: (
      <dl className="space-y-2 sm:space-y-5">
        {skillsCategories.map(({ name, skills }) => (
          <div key={name} className="sm:grid sm:grid-cols-[10rem_1fr] sm:items-center">
            <dt className="text-sm text-muted-foreground sm:text-base">{name}</dt>
            <dd className="flex flex-wrap gap-x-3 gap-y-0.5 sm:mt-0 sm:gap-x-6 sm:gap-y-2">
              {skills.slice(0, MAX_SKILLS).map((skill, i) => (
                <span
                  key={skill.name}
                  className={cn(
                    "items-center gap-1.5 text-sm font-medium sm:inline-flex sm:gap-2 sm:text-xl",
                    i < MAX_SKILLS_ON_PHONES ? "inline-flex" : "hidden",
                  )}
                >
                  <img src={`/images/skills/${skill.icon}`} alt="" className="h-4 w-4 object-contain sm:h-6 sm:w-6" />
                  {skill.name}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    ),
  },
  {
    id: "opensource",
    title: "Open source I work on",
    seconds: 9,
    content: (
      <Rows
        rows={openSourceProjects.map((project) => ({
          title: project.title,
          meta: `${project.role === "maintainer" ? "Maintainer" : "Contributor"} · ${project.stars.toLocaleString("en-US")} stars`,
          text: inShort(project.description),
        }))}
      />
    ),
  },
  {
    id: "buildyourownx",
    title: "Tools I rebuilt from scratch",
    seconds: 9,
    content: (
      <Rows
        rows={buildYourOwnXProjects.map((project) => ({
          title: project.title,
          text: inShort(project.description),
        }))}
      />
    ),
  },
  {
    id: "games",
    title: "Games I made for fun",
    seconds: 8,
    images: games.map((game) => `/images/games/${game.image}`),
    content: (
      <ul className="grid gap-3 sm:grid-cols-3 sm:gap-6">
        {games.map((game) => (
          <li key={game.id} className="flex items-center gap-4 sm:block">
            <Screenshot src={`/images/games/${game.image}`} alt="" className="aspect-[16/9] w-32 shrink-0 sm:w-full" />
            <p className="font-semibold sm:mt-3 sm:text-xl">{game.title}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "education",
    title: "What I've studied",
    seconds: 7,
    content: (
      <Rows
        rows={education.map((item) => ({
          title: `${item.degree}, ${item.field}`,
          meta: item.period,
          text: item.institution,
        }))}
      />
    ),
  },
  {
    id: "certifications",
    title: "Certifications",
    seconds: 9,
    content: (
      <ul className="grid gap-x-10 gap-y-1.5 sm:grid-cols-2 sm:gap-y-5">
        {certifications.map((cert) => (
          <li key={cert.title}>
            <p className="text-sm font-semibold sm:text-lg">{cert.title}</p>
            <p className="hidden text-muted-foreground sm:block">{cert.organization}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "youtube",
    title: "I teach on YouTube",
    seconds: 8,
    images: playlists.map(({ thumbnail }) => `/images/youtube/${thumbnail}`),
    content: (
      <>
        <Lead>
          {subscribers} subscribers, {totalViews} views and {videosCount} videos.
        </Lead>
        <ul className="mt-5 grid gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-6">
          {playlists.map((playlist) => (
            <li key={playlist.id} className="flex items-center gap-4 sm:block">
              <Screenshot
                src={`/images/youtube/${playlist.thumbnail}`}
                alt=""
                className="aspect-video w-24 shrink-0 sm:w-full"
              />
              <p className="text-sm font-semibold sm:mt-3 sm:text-lg">{playlist.title}</p>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    id: "articles",
    title: "I write about what I learn",
    seconds: 8,
    content: (
      <Rows
        rows={articles.slice(0, MAX_ARTICLES).map((article) => ({
          title: article.title,
          meta: article.platform,
          text: article.description,
        }))}
      />
    ),
  },
  {
    id: "books",
    title: "Books I enjoyed",
    seconds: 7,
    images: shownBooks.map((book) => book.coverUrl),
    content: (
      <ul className="grid grid-cols-4 gap-3 sm:gap-5 sm:grid-cols-8">
        {shownBooks.map((book) => (
          <li key={book.title}>
            <Screenshot src={book.coverUrl} alt={`${book.title} by ${book.author}`} className="aspect-[3/4] rounded" />
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "connect",
    title: "Let's connect",
    seconds: 0, // The last slide stays.
    content: (
      <>
        <Lead>That&apos;s my portfolio in short. Thanks for watching.</Lead>
        <div className="mt-5 sm:mt-8">
          <Rows textOnPhones rows={contacts} />
        </div>
      </>
    ),
  },
];

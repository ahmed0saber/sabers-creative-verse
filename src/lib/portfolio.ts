// Every piece of portfolio content as one catalog. Desktop, Game, Dev, Hacker and AI modes,
// llms.txt, llms-full.txt and knowledge.json (the AI's data) all read from
// here, so content added to src/data shows up everywhere.
//
// To add a section: add its key to SectionKey and the type checker points at
// what is missing. `pnpm generate-llms` fails if any field is left out of
// llms-full.txt.
import articles from "@/data/articles";
import { books } from "@/data/books";
import buildYourOwnXProjects from "@/data/build-x-projects";
import certifications from "@/data/certifications";
import education from "@/data/education";
import experience from "@/data/experience";
import games from "@/data/games";
import journey from "@/data/journey";
import openSourceProjects from "@/data/opensource-projects";
import { faqs, otherProfiles, quickFacts } from "@/data/profile";
import projects from "@/data/projects";
import skillsCategories from "@/data/skills";
import socialPlatforms from "@/data/social-platforms";
import youtubeContent from "@/data/youtube-content";
import { slugify } from "@/lib/slugify";

export type SectionKey =
  | "quick-facts"
  | "journey"
  | "skills"
  | "experience"
  | "education"
  | "certifications"
  | "projects"
  | "games"
  | "open-source"
  | "build-your-own-x"
  | "books"
  | "youtube"
  | "articles"
  | "faq"
  | "connect";

export interface PortfolioItem {
  /** Stable id: "<section>/<slug>". */
  id: string;
  title: string;
  /** Short facts shown next to the title: dates, author, platform... */
  meta?: string;
  /** One or two sentences, for lists. */
  summary: string;
  /** Everything else about the item, as Markdown. Empty when title, meta,
   *  summary and url already say it all. */
  body: string;
  /** Longer background, in Ahmed's own words. */
  story?: string;
  url?: string;
}

export interface PortfolioSection {
  key: SectionKey;
  title: string;
  /** What one item is called: "Book", "Game"... */
  itemLabel: string;
  /** Context that applies to the whole section. */
  note?: string;
  items: PortfolioItem[];
  /** The source data without display-only fields. */
  data: unknown;
}

const displayOnly = new Set([
  "id",
  "icon",
  "image",
  "images",
  "coverUrl",
  "thumbnail",
  "audioStart",
  "color",
  "bgGradient",
  "isCurrentSite",
]);

const clean = (data: unknown): unknown =>
  JSON.parse(JSON.stringify(data, (key, value) => (displayOnly.has(key) ? undefined : value)));

export { slugify };

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

/** Joins the parts that exist with blank lines. */
const blocks = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n\n");

const links = (item: { demoUrl?: string; githubUrl?: string }) =>
  [item.demoUrl && `Demo: ${item.demoUrl}`, item.githubUrl && `GitHub: ${item.githubUrl}`]
    .filter(Boolean)
    .join("\n");

const { channelStats } = youtubeContent;

export const sections: Record<SectionKey, PortfolioSection> = {
  "quick-facts": {
    key: "quick-facts",
    title: "Quick Facts",
    itemLabel: "Fact",
    data: clean(quickFacts),
    items: quickFacts.map((fact) => ({
      id: `quick-facts/${slugify(fact.label)}`,
      title: fact.label,
      summary: fact.value,
      body: "",
    })),
  },
  journey: {
    key: "journey",
    title: "Journey",
    itemLabel: "Journey",
    note: journey.headline,
    data: clean(journey),
    items: [
      {
        id: "journey/story",
        title: "How it started",
        summary: "From making games as a child to working as a software engineer.",
        body: "",
        story: journey.story.trim(),
      },
      {
        id: "journey/timeline",
        title: "Timeline",
        summary: `${journey.milestones.length} milestones, from before 2014 to the present.`,
        body: list(journey.milestones.map((m) => `${m.year}, ${m.title}: ${m.description}`)),
      },
      {
        id: "journey/references",
        title: "References",
        summary: "Public profiles and repositories that date the early years.",
        body: list(
          journey.references.map((r) => `${r.label}${r.year ? ` (${r.year})` : ""}: ${r.url}`),
        ),
      },
    ],
  },
  skills: {
    key: "skills",
    title: "Skills",
    itemLabel: "Skills",
    data: clean(skillsCategories),
    items: skillsCategories.map((category) => ({
      id: `skills/${slugify(category.name)}`,
      title: category.name,
      summary: category.skills.map((skill) => skill.name).join(", "),
      body: "",
    })),
  },
  experience: {
    key: "experience",
    title: "Experience",
    itemLabel: "Job",
    data: clean(experience),
    items: experience.map((job) => ({
      id: `experience/${slugify(job.company)}`,
      title: `${job.title} at ${job.company}`,
      meta: `${job.period.join(" & ")}; ${job.type}; ${job.location}`,
      summary: job.description,
      body: blocks(
        `Responsibilities:\n${list(job.responsibilities)}`,
        `Technologies: ${job.technologies.join(", ")}`,
      ),
    })),
  },
  education: {
    key: "education",
    title: "Education",
    itemLabel: "Degree or program",
    data: clean(education),
    items: education.map((edu) => ({
      id: `education/${slugify(`${edu.degree} ${edu.field}`)}`,
      title: `${edu.degree} in ${edu.field}`,
      meta: edu.period,
      summary: `${edu.institution} (${edu.location})`,
      body: list(edu.achievements),
    })),
  },
  certifications: {
    key: "certifications",
    title: "Certifications",
    itemLabel: "Certification",
    data: clean(certifications),
    items: certifications.map((cert) => ({
      id: `certifications/${slugify(cert.title)}`,
      title: cert.title,
      meta: cert.date,
      summary: `Issued by ${cert.organization}`,
      body: "",
      url: cert.verifyUrl,
    })),
  },
  projects: {
    key: "projects",
    title: "Projects",
    itemLabel: "Project",
    data: clean(projects),
    items: projects.map((project) => ({
      id: `projects/${slugify(project.title)}`,
      title: project.title,
      summary: project.description,
      body: blocks(
        project.details?.trim(),
        `Highlights: ${project.highlights.join(", ")}`,
        `Tech: ${project.tags.join(", ")}`,
        links(project),
      ),
      story: project.story?.trim(),
      url: project.demoUrl || project.githubUrl,
    })),
  },
  games: {
    key: "games",
    title: "Games",
    itemLabel: "Game",
    note: "Small browser games built over weekends, just for fun.",
    data: clean(games),
    items: games.map((game) => ({
      id: `games/${game.id}`,
      title: game.title,
      summary: game.tagline,
      body: blocks(
        game.details.trim(),
        `How to play:\n${list(game.howToPlay)}`,
        `Tech: ${game.tags.join(", ")}`,
        links(game),
      ),
      url: game.demoUrl,
    })),
  },
  "open-source": {
    key: "open-source",
    title: "Open Source",
    itemLabel: "Open-source project",
    data: clean(openSourceProjects),
    items: openSourceProjects.map((project) => ({
      id: `open-source/${slugify(project.title)}`,
      title: project.title,
      meta: `${project.role}; ${project.stars} stars; ${project.forks} forks`,
      summary: project.description,
      body: blocks(
        `${project.role === "maintainer" ? "Highlight" : "Ahmed's contribution"}: ${project.contributions}`,
        project.pullRequestsUrl && `Ahmed's pull requests: ${project.pullRequestsUrl}`,
        `Tech: ${project.tags.join(", ")}`,
      ),
      url: project.githubUrl,
    })),
  },
  "build-your-own-x": {
    key: "build-your-own-x",
    title: "Build Your Own X",
    itemLabel: "Build Your Own X project",
    note: "Hands-on projects where Ahmed rebuilds popular tools and systems from scratch.",
    data: clean(buildYourOwnXProjects),
    items: buildYourOwnXProjects.map((project) => ({
      id: `build-your-own-x/${slugify(project.title)}`,
      title: project.title,
      summary: project.description,
      body: links(project),
      url: project.githubUrl,
    })),
  },
  books: {
    key: "books",
    title: "Books",
    itemLabel: "Book",
    note: "A curated selection of books Ahmed enjoyed, not every book he has read.",
    data: clean(books),
    items: books.map((book) => ({
      id: `books/${slugify(book.title)}`,
      title: book.title,
      meta: `by ${book.author}; rated ${book.rating}/5`,
      summary: book.description,
      body: "",
    })),
  },
  youtube: {
    key: "youtube",
    title: "YouTube",
    itemLabel: "YouTube playlist",
    note: `Channel ${channelStats.handle}: ${channelStats.subscribers} subscribers, ${channelStats.totalViews} views, ${channelStats.videosCount} videos.`,
    data: clean(youtubeContent),
    items: youtubeContent.videos.map((video) => ({
      id: `youtube/${slugify(video.title)}`,
      title: video.title,
      meta: `${video.publishedAt}; ${video.duration}; ${video.views} views`,
      summary: video.description,
      body: `Topics: ${video.tags.join(", ")}`,
      url: video.url,
    })),
  },
  articles: {
    key: "articles",
    title: "Articles",
    itemLabel: "Article",
    data: clean(articles),
    items: articles.map((article) => ({
      id: `articles/${slugify(article.title)}`,
      title: article.title,
      meta: `${article.platform}; ${article.publishedAt}; ${article.readTime}`,
      summary: article.description,
      body: `Topics: ${article.tags.join(", ")}`,
      url: article.url,
    })),
  },
  faq: {
    key: "faq",
    title: "FAQ",
    itemLabel: "Question",
    data: clean(faqs),
    items: faqs.map((faq) => ({
      id: `faq/${slugify(faq.question)}`,
      title: faq.question,
      summary: faq.answer,
      body: "",
    })),
  },
  connect: {
    key: "connect",
    title: "Links & Contact",
    itemLabel: "Contact",
    data: clean([...socialPlatforms, ...otherProfiles]),
    items: [
      ...socialPlatforms.map((platform) => ({
        id: `connect/${slugify(platform.name)}`,
        title: platform.name,
        meta: platform.followers
          ? `${platform.handle}; ${platform.followers} followers`
          : platform.handle,
        summary: platform.description,
        body: "",
        url: platform.url,
      })),
      ...otherProfiles.map((other) => ({
        id: `connect/${slugify(other.name)}`,
        title: other.name,
        meta: other.handle,
        summary: other.description,
        body: "",
        url: other.url,
      })),
    ],
  },
};

/** The sections in the order Normal mode shows them. */
export const allSections = Object.values(sections);

/** One item as a Markdown bullet: linked title, short facts and summary. */
export const itemToLine = (item: PortfolioItem) =>
  `- ${item.url ? `[${item.title}](${item.url})` : `**${item.title}**`}${
    item.meta ? ` (${item.meta})` : ""
  }: ${item.summary}`;

/** Everything known about one item, as Markdown under a heading. */
export const itemToMarkdown = (item: PortfolioItem, heading = "#") =>
  blocks(
    `${heading} ${item.title}${item.meta ? `\n${item.meta}` : ""}`,
    item.summary,
    item.body,
    // Skip the link when the body already lists it.
    item.url && !item.body.includes(item.url) && `Link: ${item.url}`,
    item.story && `${heading}# Story (in Ahmed's own words)\n\n${item.story}`,
  );

import { productionUrl } from "@/data/profile";
import type { Project } from "@/types/Project";

const developerPortfolio: Project = {
  id: "4",
  title: "Developer Portfolio",
  highlights: ["RAG", "8+ Modes"],
  description:
    "This portfolio website, with eight ways to explore it: a regular page, a short résumé, a slide story, a desktop with windows, a small game, a VS Code-style workspace, a terminal, and an AI assistant. It also has its own blog, managed with Pages CMS.",
  details: `This portfolio is a project of its own, and its code is open source. The same content can be explored in eight modes. Normal mode is a regular page with sections for experience, skills, projects, games, books and more. Recruiter mode is a short résumé for a quick overview. Story mode presents the portfolio as full-screen slides that play on their own, like social media stories. Desktop mode is a small operating system where every section is an app, with windows to move and resize. Game mode is a pixel town where every building is a section to walk into. Dev mode looks like VS Code, with every project as a folder and every section as a JSON file. Hacker mode is a terminal with commands such as "ls projects" and "cat qgame", tab completion and command history. AI mode is a chat that answers questions about me and my work.

All the content lives in typed data files that feed a single catalog. The eight modes read from it, and so do the text files written for AI assistants (llms.txt and llms-full.txt), so new content shows up everywhere without being copied. The site also has light and dark themes, a narrated version of my journey with synced captions, and structured data for search engines.

The site has its own blog too. Each article is a Markdown file in the repository, and I write and edit them in Pages CMS, a dashboard where every save is a commit. The articles become static pages at build time, and drafts stay off the site until they are ready. Readers can search the blog, filter it by topic and mark articles as read, and Arabic articles are shown right to left.

I built it with Next.js, React, TypeScript and Tailwind CSS, exported as a fully static site hosted on Cloudflare Pages. The AI mode uses retrieval-augmented generation (RAG): a separate Express server searches Pinecone for the passages related to each question, then streams an answer from a model running on Groq. This also keeps the API keys out of the browser.`,
  tags: [
    "Next.js",
    "React.js",
    "TypeScript",
    "Tailwind CSS",
    "Radix UI",
    "Static Export (SSG)",
    "RAG",
    "Express.js",
    "Pinecone",
    "Groq",
    "Cloudflare Pages",
    "Blog",
    "Pages CMS",
    "Markdown",
  ],
  images: [
    "portfolio/01-overview.webp",
    "portfolio/02-recruiter-mode.webp",
    "portfolio/03-story-mode.webp",
    "portfolio/04-desktop-mode.webp",
    "portfolio/05-game-mode.webp",
    "portfolio/06-dev-mode.webp",
    "portfolio/07-hacker-mode.webp",
    "portfolio/08-ai-mode.webp",
    "portfolio/09-blog.webp",
    "portfolio/10-how-its-built.webp",
  ],
  demoUrl: productionUrl,
  githubUrl: "https://github.com/ahmed0saber/sabers-creative-verse",
  isCurrentSite: true,
};

export default developerPortfolio;

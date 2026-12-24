// Single source of truth for SEO / GEO facts: page metadata, JSON-LD,
// the Quick Facts and FAQ sections, sitemap, robots and llms.txt all read
// from here, so they can never disagree with each other.
//
// Positioning rule: visible copy is demand-led (track record, teams, impact).
// "Open to opportunities" lives only in machine-facing places: metadata,
// JSON-LD and llms.txt (see `openTo` below).

export const productionUrl = "https://ahmed0saber.pages.dev";

// Base for every absolute URL (canonical, og:image, JSON-LD, sitemap).
// - `next dev` → http://localhost:8080, so SEO extensions can load the OG card locally.
// - `pnpm preview:local` sets NEXT_PUBLIC_SITE_URL to localhost for a built copy.
// - Any other build (Cloudflare Pages) → the production URL.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:8080" : productionUrl)
).replace(/\/$/, "");

// Bump this when the content changes. It drives the sitemap's lastModified,
// the navbar's "Last updated", the footer year and the years of experience.
// A fixed string (not `new Date()`) keeps every route fully static.
export const lastUpdated = "2026-12-23";

// First full-time frontend role (Across The Globe, April 2022).
const careerStart = "2022-04-01";

const msPerYear = 365.25 * 24 * 60 * 60 * 1000;
export const yearsOfExperience = Math.floor(
  (Date.parse(lastUpdated) - Date.parse(careerStart)) / msPerYear,
);
export const experienceLabel = `${yearsOfExperience}+ years`;

export const lastUpdatedYear = lastUpdated.slice(0, 4);
export const lastUpdatedMonthYear = new Date(`${lastUpdated}T00:00:00Z`).toLocaleDateString(
  "en-US",
  { month: "long", year: "numeric", timeZone: "UTC" },
);

export const profile = {
  name: "Ahmed Saber",
  givenName: "Ahmed",
  familyName: "Saber",
  handle: "ahmed0saber",
  jobTitle: "Front-End Software Engineer",
  country: "Egypt",
  countryCode: "EG",
  timezone: "UTC+2",
  email: "ahmed0saber33@gmail.com",
  image: "/images/ahmed-saber.webp",
  ogImage: "/og.jpg",
  // Used word for word on LinkedIn, GitHub, dev.to, Medium and YouTube too.
  headline:
    "Front-End Software Engineer · React, Next.js & TypeScript · Based in Egypt, working with teams worldwide",
  // Machine-facing only (metadata, JSON-LD, llms.txt). Never in visible copy.
  openTo: "Open to new opportunities and collaborations, remote or in Egypt.",
  knowsAbout: [
    "Software Engineering",
    "Frontend Engineering",
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
    "Redux",
    "TanStack Query",
    "Zustand",
    "React Native",
    "Web Performance",
    "Web Accessibility",
    "Web Security",
    "Internationalization",
    "Micro-frontends",
    "Web Components",
    "Progressive Web Apps",
    "Node.js",
    "Python",
    "PostgreSQL",
    "MongoDB",
    "GraphQL",
    "Serverless",
    "Software Testing",
    "System Design",
    "Software Architecture",
    "Design Patterns",
    "Clean Code",
    "AI Agents",
  ],
  languages: ["Arabic", "English"],
};

// Profiles without a card in the Connect section. Used in JSON-LD and in
// every text version of the portfolio.
export const otherProfiles = [
  {
    name: "dev.to",
    handle: "@ahmed0saber",
    url: "https://dev.to/ahmed0saber",
    description: "Technical articles on dev.to",
  },
  {
    name: "Medium",
    handle: "@ahmed0saber",
    url: "https://ahmed0saber.medium.com",
    description: "Articles on Medium",
  },
];

export const seo = {
  title: `${profile.name} — ${profile.jobTitle} | Egypt & Remote`,
  // Max 160 characters (checked on prebuild by scripts/generate-llms.ts).
  // Most important words first: snippets get cut from the end.
  description: `Front-end software engineer in Egypt with ${experienceLabel} building fast, accessible web apps in React, Next.js & TypeScript. Open to opportunities & collaborations.`,
  keywords: [
    "software engineer",
    "front-end software engineer",
    "frontend engineer",
    "frontend developer",
    "React engineer",
    "Next.js developer",
    "TypeScript",
    "web performance",
    "web accessibility",
    "Egypt",
    "Cairo",
    "remote",
    "Ahmed Saber",
    "ahmed0saber",
  ],
};

// Third-person summary for machine-facing text (llms.txt).
export const summary = `${profile.name} (${profile.handle}) is a front-end software engineer based in ${profile.country} who builds fast, accessible web products with React, Next.js and TypeScript. For ${experienceLabel} Ahmed has worked with product teams in Saudi Arabia, the UAE, Qatar, India and Egypt, and shares that knowledge through teaching, open source and content.`;

export interface QuickFact {
  label: string;
  value: string;
}

// Visible on the page: short, quotable, demand-led. No "available" wording.
export const quickFacts: QuickFact[] = [
  { label: "Role", value: profile.jobTitle },
  { label: "Based in", value: `${profile.country} (${profile.timezone})` },
  {
    label: "Experience",
    value: `${experienceLabel} professionally, building software since 2014`,
  },
  {
    label: "Teams I've worked with",
    value: "Saudi Arabia, the UAE, Qatar, India and Egypt (remote and hybrid)",
  },
  {
    label: "Core stack",
    value: "React, Next.js, TypeScript, Tailwind CSS, Node.js",
  },
  { label: "Languages", value: profile.languages.join(", ") },
  {
    label: "Community",
    value: "43K+ LinkedIn followers, YouTube educator, frontend instructor, open-source contributor",
  },
];

export interface Faq {
  question: string;
  answer: string;
}

// Written the way a company researching Ahmed would ask. Rendered on the page
// and as FAQPage JSON-LD, and copied into llms.txt.
export const faqs: Faq[] = [
  {
    question: "What does Ahmed Saber specialize in?",
    answer: `Ahmed Saber is a front-end software engineer specializing in React, Next.js and TypeScript, with ${experienceLabel} of professional experience. The work centers on fast, accessible and maintainable user interfaces, from component architecture and state management to performance, internationalization and micro-frontends.`,
  },
  {
    question: "Where is Ahmed Saber based, and which international teams has Ahmed worked with?",
    answer:
      "Ahmed Saber is based in Egypt (UTC+2). Ahmed has worked remotely with product teams in Saudi Arabia (V For Technology), the UAE (Valinteca, Dubai), Qatar (Orizon PR & Marketing, Doha) and India (Across The Globe, Bengaluru), and in a hybrid setup with EraaSoft in Cairo.",
  },
  {
    question: "What kind of products has Ahmed Saber built?",
    answer:
      "E-commerce websites and landing pages, web applications with real-time and multilingual features, Intern2Grow (a virtual internship platform), ContentAt (a content creation tool for covers, thumbnails and PDF carousels), QGame (a game platform built with Web Components and micro-frontends), Gym Tracker (an offline-first progressive web app) and this portfolio website, which can be explored as a page, a short résumé, a slide story, a desktop with windows, a small game, a code editor, a terminal or an AI chat.",
  },
  {
    question: "How does Ahmed Saber approach performance and accessibility?",
    answer:
      "Performance is treated as a product feature. On Intern2Grow, Ahmed moved the site to static site generation, migrated hosting to Cloudflare before hitting Vercel's serverless limits (98,000 of 100,000 monthly invocations), and split the backend into a Hono and Deno API with Deno KV caching. Accessibility is part of the same standard, and Ahmed teaches it in the Web Accessibility 101 series on YouTube.",
  },
  {
    question: "Does Ahmed Saber teach or mentor developers?",
    answer:
      "Yes. Ahmed has been a frontend instructor at EraaSoft, mentored junior and intern developers at Valinteca, publishes programming tutorials on YouTube (@ahmed0saber), and writes articles on EqraaTech, dev.to and Medium.",
  },
  {
    question: "What is the best way to reach Ahmed Saber?",
    answer:
      "By email at ahmed0saber33@gmail.com or on LinkedIn (linkedin.com/in/ahmed0saber). All channels are listed in the Let's Connect section.",
  },
];

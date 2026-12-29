# Ahmed Saber — Portfolio

A fast, modern, and customizable developer portfolio built with Next.js (static export), React, and TypeScript. It showcases projects, articles, YouTube content, open‑source work, experience, and education — all rendered from typed data sources.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, `output: "export"` — SSG only) + React 19 + TypeScript
- **Styling**: Tailwind CSS 3 (+ tailwindcss-animate)
- **UI Primitives**: Radix UI
- **Icons**: lucide-react
- **Routing**: Next.js App Router (`/`, `/dev`, `/hacker`, `/ai`)
- **Linting**: ESLint 9 (TypeScript + React hooks + refresh)
- **User Tracking**: Microsoft Clarity

---

## Features

- **Multiple display modes**: `NormalMode`, `RecruiterMode`, `StoryMode`, `DesktopMode`, `GameMode`, `DevMode`, `HackerMode`, and `AIMode`
- **Typed content sources** under `src/data` with dedicated `src/types`
- **Responsive, accessible UI** using Radix primitives and Tailwind
- **Pretty animations** configured in `tailwind.config.ts`
- **Zero server-side requirements** — every route is pre-rendered to static HTML at build time

---

## Quick Start

```bash
# 1) Install dependencies
npm install

# 2) Start dev server (http://localhost:8080)
npm run dev

# 3) Build for production
npm run build

# 4) Preview the production build (serves ./out)
npm run preview
```

Dev server runs on port `8080` (see the `dev` script in `package.json`).

AI mode sends questions to the AI proxy , deployed at https://portfolio-ai-proxy-three.vercel.app, which holds the model key. To use another proxy, set `NEXT_PUBLIC_AI_PROXY_URL` in `.env`; it is inlined into the client bundle at **build** time, so set it wherever the site is built too. The proxy's `ALLOWED_ORIGINS` must include the site's origin.

---

## Project Structure

```text
.
├─ public/                 # Static assets (favicons, images, manifest)
├─ src/
│  ├─ app/               # Next.js App Router: layout, one page per mode, 404
│  ├─ components/
│  │  ├─ layout/          # Navbar, Footer
│  │  ├─ modes/           # NormalMode (+ sections), RecruiterMode, StoryMode, DesktopMode, GameMode, DevMode, HackerMode, AIMode
│  │  └─ ui/              # Reusable UI components (Radix-based)
│  ├─ contexts/           # React context (ThemeContext)
│  ├─ data/               # Portfolio content (projects, skills, etc.)
│  ├─ lib/                # Utilities (e.g., class names helpers)
│  ├─ types/              # TypeScript types for data
│  └─ utils/              # Helpers (e.g., README generation)
├─ tailwind.config.ts     # Tailwind setup + animations
├─ next.config.ts         # Next.js config (static export)
├─ eslint.config.js       # ESLint config
└─ package.json           # Scripts and dependencies
```

---

## Scripts

- **dev**: `next dev -p 8080`
- **build**: `next build` (runs `generate-llms` first, outputs `out/`)
- **preview**: serve `out/` locally
- **lint**: `eslint .`

---

## Customizing Your Content

Most content lives in `src/data/` and is strongly typed via `src/types/`.

- **Profile**: `src/data/developer-details.tsx`
- **Experience**: `src/data/experience.tsx`
- **Education**: `src/data/education.tsx`
- **Skills**: `src/data/skills.tsx`
- **Projects**: one file each in `src/data/projects/`, listed in order in `src/data/projects.tsx`
- **Open Source**: `src/data/opensource-projects.tsx`
- **Articles**: `src/data/articles.tsx` (published on other sites)
- **Blog**: one Markdown file per post in `content/blog/`, see [Blog](#blog)
- **YouTube**: `src/data/youtube-content.tsx`
- **Socials**: `src/data/social-platforms.tsx`
- **Games**: `src/data/games.tsx`
- **Build Your Own X**: `src/data/build-x-projects.tsx`
- **Books**: `src/data/books.tsx`
- **Certifications**: `src/data/certifications.tsx`
- **Journey**: `src/data/journey.tsx`
- **Modes**: `src/data/modes.ts`, with a light and a dark preview of each in `public/images/modes/`
- **Quick facts, FAQ, SEO**: `src/data/profile.ts`

`src/lib/portfolio.ts` turns all of it into one catalog that Dev, Hacker and AI modes, `llms.txt`, `llms-full.txt` and `knowledge.json` read from. New items appear everywhere on their own; a new section needs an entry there.

`public/knowledge.json` is what the AI proxy answers from. After deploying a content change, run `npm run seed` in the proxy so its search index matches.

Update these files to instantly reflect changes across the portfolio. Types under `src/types/` guide the shape of each dataset.

---

## Blog

Posts are Markdown files in `content/blog/`, rendered at build time to `/blog/` and `/blog/<file name>/`.

To write from a dashboard, sign in at [app.pagescms.org](https://app.pagescms.org) with GitHub, install its GitHub App on this repository and open it. `.pages.yml` defines the form. Saving a post commits it, and the site shows it after the next build. New posts start as drafts; turn **Draft** off to publish. Drafts are left out of the site but are visible in the repository.

---

## Theming and Styles

- Tailwind is preconfigured with dark mode and custom animations in `tailwind.config.ts`.
- Global styles live in `src/globals.css` and `src/index.css`.
- UI components under `src/components/ui/` are built on Radix UI primitives.

---

## Development Notes

- Import alias `@` maps to `./src` (see `tsconfig.json`).
- Each mode is its own route under `src/app/`; the mode UIs live in `src/components/modes/`.
- The site is SSG only: no SSR, ISR, route handlers or middleware. `output: "export"` makes the build fail if any of those sneak in.
- Dev mode's README is generated by `src/utils/generateReadme.tsx`.

---

## Deployment

The site is static — deploy the `out/` directory after `npm run build`. Unknown paths are served `out/404.html`.

- Works well on Netlify, GitHub Pages, Cloudflare Pages, etc.

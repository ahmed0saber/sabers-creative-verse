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

- **Multiple display modes**: `NormalMode`, `DevMode`, `HackerMode`, and `AIMode`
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
│  │  ├─ modes/           # DevMode, HackerMode, NormalMode (+ sections)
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
- **Projects**: `src/data/projects.tsx`
- **Open Source**: `src/data/opensource-projects.tsx`
- **Articles**: `src/data/articles.tsx`
- **YouTube**: `src/data/youtube-content.tsx`
- **Socials**: `src/data/social-platforms.tsx`

Update these files to instantly reflect changes across the portfolio. Types under `src/types/` guide the shape of each dataset.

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
- A helper to generate README-like content from your data exists at `src/utils/generateReadme.tsx`.

---

## Deployment

The site is static — deploy the `out/` directory after `npm run build`. Unknown paths are served `out/404.html`.

- Works well on Netlify, GitHub Pages, Cloudflare Pages, etc.

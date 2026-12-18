# Migration Plan: Vite + React Router → Next.js (Static Export / SSG only)

> **Status: done (2026-12-18).** Next.js 16.5.3 + React 19, `output: "export"`. Verified in the browser against the built `out/` folder. See "Outcome" and "Cloudflare deployment" at the end for what changed from the plan.

**Goal:** Move the portfolio from Vite 5 + `react-router-dom` to Next.js (App Router) with `output: "export"`, so every route is pre-rendered to plain HTML at build time. No SSR, no ISR, no Route Handlers / API routes, no middleware, no Server Actions. The deploy artifact stays a folder of static files (`out/`), same as `dist/` today.

**Branch:** work directly on `main`, one commit per phase so any phase can be reverted on its own.

---

## 0. Current state (what we're migrating)

| Area | Today | Notes for migration |
|---|---|---|
| Entry | `index.html` → `src/main.tsx` → `src/App.tsx` | Replaced by `app/layout.tsx` + per-route `page.tsx` |
| Routing | `BrowserRouter` with `/`, `/dev`, `/hacker`, `/ai`, `*` | Maps 1:1 to App Router folders + `not-found.tsx` |
| Router hooks | `Link`, `useLocation` in `Navbar.tsx`, `Link` in `NotFound.tsx` | → `next/link`, `usePathname` |
| Head / SEO | Static `<meta>`/OG/favicons in `index.html` | → `metadata` export in `app/layout.tsx` (+ per-page titles) |
| Hotjar | Inline lazy-loader script in `index.html` | → `next/script` (`strategy="afterInteractive"`) with the same lazy-on-interaction logic |
| Theme | `ThemeContext` reads `localStorage` in `useState` initializer; inline anti-flash script in `<body>` | **Breaks at build time** (no `localStorage` during prerender). Needs rework — see §4 |
| Fonts | Outfit via CSS `@import` in `globals.css`; JetBrains Mono injected via `useEffect` in `App.tsx` | → `next/font/google` (self-hosted at build, no layout shift) |
| AI mode | `@google/genai` called from the browser with `import.meta.env.VITE_GEMINI_API_KEY` | No API routes allowed → stays client-side, env var becomes `NEXT_PUBLIC_GEMINI_API_KEY`. Key is public in the bundle exactly as it is today (see §7) |
| Env | `.env` with `VITE_GEMINI_API_KEY` | Rename key |
| Path alias | `@/*` → `src/*` | Keep; Next reads `tsconfig.json` `paths` natively |
| Styling | Tailwind 3 + PostCSS, `src/index.css` + `src/globals.css` | Keep Tailwind 3 as-is; import both CSS files in root layout |
| UI | shadcn/Radix (`components.json` with `rsc: false`) | Components with Radix need `"use client"`; flip `rsc: true` in `components.json` |
| Static assets | `public/` (favicons, images, `audio/intro.mp3`, `audio/intro.vvt`, `llms.txt`, `robots.txt`, manifest) | Next serves `public/` the same way — no change |
| Build step | `prebuild` runs `scripts/generate-llms.ts` via `tsx` | Keep; update tech-stack text inside the script |
| Images | Plain `<img>` in 5 components | Keep `<img>` (or `next/image` with `unoptimized: true`); image optimization isn't available in static export |
| Dev tooling | `lovable-tagger`, `@vitejs/plugin-react-swc`, `eslint-plugin-react-refresh` | Remove |

All four "modes" and the 404 page are pure client-side UIs reading local data from `src/data/*`, so every route is a natural SSG candidate.

---

## 1. Phase 1 — Scaffold Next.js alongside existing code

1. Install: `pnpm add next@latest` (React 18 is supported by Next 14; Next 15+ wants React 19 — decide in step 2).
2. **React version decision:** upgrade to React 19 + Next 15/16 (recommended; check Radix/lucide peer ranges, they all support 19) **or** pin Next 14 to stay on React 18. Plan assumes latest Next + React 19.
3. Create `next.config.ts`:
   ```ts
   import type { NextConfig } from "next";
   const nextConfig: NextConfig = {
     output: "export",          // SSG only: `next build` emits ./out
     trailingSlash: true,       // /dev/index.html — works on any static host without rewrites
     images: { unoptimized: true },
   };
   export default nextConfig;
   ```
   `output: "export"` makes the build **fail** if anything requires a server (dynamic route without `generateStaticParams`, Route Handlers using request data, `cookies()`, `headers()`, `revalidate`, middleware, Server Actions). That's the guardrail enforcing "SSG only".
4. Update `package.json` scripts:
   ```json
   "dev": "next dev -p 8080",
   "prebuild": "pnpm run generate-llms",
   "build": "next build",
   "preview": "npx serve out",
   "lint": "eslint ."
   ```
5. Update `tsconfig.json` to a single Next-style config (merge `tsconfig.app.json`, drop `tsconfig.node.json` project references): `"jsx": "preserve"`, `"moduleResolution": "bundler"`, `"plugins": [{ "name": "next" }]`, keep `paths: { "@/*": ["./src/*"] }`, `include` `next-env.d.ts`, `src`, `app`, `.next/types/**/*.ts`. Remove `allowImportingTsExtensions` (Next doesn't need it; drop `.tsx` extensions in imports, e.g. `./App.tsx` in `main.tsx` goes away anyway).
6. `.gitignore`: add `.next/`, `out/`, `next-env.d.ts`.

## 2. Phase 2 — App Router structure

Put the router under `src/app/` (Next supports `src/app`), keeping all existing code where it is:

```text
src/app/
├─ layout.tsx          # <html>, <body>, fonts, metadata, ThemeProvider, Navbar, <main>, LinkedInBanner, Hotjar, theme script
├─ page.tsx            # "/"       → <NormalMode />
├─ dev/page.tsx        # "/dev"    → <DevMode />
├─ hacker/page.tsx     # "/hacker" → <HackerMode />
├─ ai/page.tsx         # "/ai"     → <AIMode />
└─ not-found.tsx       # "*"       → existing NotFound UI (exported as out/404.html)
```

- Each `page.tsx` is a **Server Component** (no `"use client"`) that exports `metadata` (title per mode, e.g. `"Dev Mode | Ahmed Saber"`) and renders the mode component. The mode components themselves get `"use client"`. This way the static HTML contains the fully rendered initial markup for each mode, which is the main SEO win over today's empty `<div id="root">`.
- `layout.tsx` exports the site-wide `metadata` moved from `index.html`: `title`, `description`, `authors`, `openGraph` (title, description, type, image), `icons` (apple-touch, 32, 16), `manifest: "/site.webmanifest"`. Add `metadataBase` with the production URL so OG image URLs are absolute.
- Delete after porting: `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `src/pages/` (move `NotFound` content into `not-found.tsx`).

## 3. Phase 3 — Replace React Router

- `src/components/layout/Navbar.tsx`: `Link` from `next/link` (`to=` → `href=`), `useLocation().pathname` → `usePathname()` from `next/navigation`. Add `"use client"`. With `trailingSlash: true`, `usePathname()` still returns `/dev` (no trailing slash), so existing active-link comparisons keep working — verify.
- `src/pages/NotFound.tsx` → `src/app/not-found.tsx` with `next/link`.
- Remove `react-router-dom`.

## 4. Phase 4 — Make client-only code prerender-safe

During `next build`, every page (including `"use client"` components) is rendered once in Node. Anything touching browser globals during render will crash the build or cause hydration mismatches.

**Theme (main issue)**
- `ThemeContext` `useState(() => localStorage.getItem(...))` throws at build. Change to: initialize from a constant default, then read the real value in a `useEffect` (or read it from `document.documentElement.classList`, which the inline script already set before hydration).
- Existing bug to fix while here: the anti-flash script only adds `.light` when stored value is `"light"`, but `ThemeProvider` defaults to **light** when nothing is stored. First-time visitors see dark, then flip to light. Make both agree on one default (script: add `.light` unless stored is `"dark"`).
- Move the anti-flash script into `layout.tsx` as an inline `<script dangerouslySetInnerHTML>` at the top of `<body>` (or `<head>`), and add `suppressHydrationWarning` on `<html>` because the class is mutated before React hydrates.
- Components branching on `theme` in render (`Navbar`, `DevMode`, `HackerMode`, `HeroSection`): the prerendered HTML will use the default theme. Prefer styling via the `.light` class / Tailwind CSS variables so markup is identical in both themes; where JS branching is unavoidable (e.g. icon toggle), render after a `mounted` flag to avoid a mismatch.

**Other browser-only usages** (already inside `useEffect`/handlers — just need `"use client"`, then verify):
- `FloatingNavigation.tsx` — `window.scrollY`, `matchMedia`, `document.getElementById` in effects/handlers ✓
- `JourneyReaderWidget.tsx` — `fetch("/audio/intro.vvt")`, audio element ✓
- `HackerMode.tsx` — `document.getElementById("terminal-output")` ✓; `new Date()` only inside a command handler ✓
- `AIMode.tsx` — initial message has `timestamp: new Date()` rendered with `toLocaleTimeString()` → **hydration mismatch** (build-time vs visit time, server vs browser locale). Render the timestamp only after mount, or omit it for the initial greeting.
- `App.tsx` JetBrains Mono `useEffect` injection → replaced by `next/font` (§5).

**`"use client"` placement:** add to every component that uses hooks, context, event handlers, or Radix: the four modes, `Navbar`, `LinkedInBanner` (if stateful), `ThemeContext`, `FloatingNavigation`, `JourneyReaderWidget`, `ProjectCard` (if interactive), and the shadcn `ui/*` components that wrap Radix (`dialog`, `dropdown-menu`, `scroll-area`). Pure presentational section components under `modes/normal/` can stay server-safe but will be pulled into the client graph anyway via `NormalMode` — that's fine for SSG.

**Data files:** `src/data/*.tsx` export JSX (lucide icons). Imports from client components are fine. Note: JSX values can't be passed as props from a Server Component to a Client Component, so keep data imports inside the client components (as today) rather than loading them in `page.tsx` and passing down.

## 5. Phase 5 — Fonts, styles, third-party scripts

- **Fonts:** in `layout.tsx`, `next/font/google` for `Outfit` (variable weight) and `JetBrains_Mono`, exposed as CSS variables (`--font-outfit`, `--font-mono`) on `<html>`. Remove the `@import url(fonts.googleapis…)` from `src/globals.css` and the `useEffect` injection. Wire into `tailwind.config.ts` `fontFamily` (`sans`, `mono`) and/or keep `body { font-family: var(--font-outfit) }`. Check where JetBrains Mono is referenced (Dev/Hacker modes) and point those at the variable.
- **CSS:** import `@/index.css` and `@/globals.css` in `layout.tsx`. `postcss.config.js` and `tailwind.config.ts` work as-is (Tailwind content globs already include `src/**`). Optionally rename `postcss.config.js` → `.mjs` since `"type": "module"` stays.
- **Hotjar:** `<Script id="hotjar-lazy" strategy="afterInteractive">` containing the current IIFE unchanged (it already defers until first user interaction).

## 6. Phase 6 — Tooling cleanup

- Remove deps: `vite`, `@vitejs/plugin-react-swc`, `lovable-tagger`, `react-router-dom`, `eslint-plugin-react-refresh`.
- Delete: `vite.config.ts`, the stray `vite.config.ts.timestamp-*.mjs` (tracked by accident), `tsconfig.app.json`, `tsconfig.node.json`, `index.html`.
- ESLint: add `eslint-config-next` (flat config via `@next/eslint-plugin-next`), drop the `react-refresh` rule, ignore `.next` and `out` instead of `dist`.
- `components.json`: `"rsc": true` so future `shadcn add` emits `"use client"` where needed.
- `scripts/generate-llms.ts`: update the "Tech Stack" lines (Next.js static export instead of Vite / react-router-dom). Its `tsx --tsconfig tsconfig.app.json` flag must point to the merged `tsconfig.json`.
- `README.md`: update tech stack, scripts, port, output folder (`out/`), project structure (`src/app/`).

## 7. Phase 7 — Environment & AI mode

- Rename `VITE_GEMINI_API_KEY` → `NEXT_PUBLIC_GEMINI_API_KEY` in `.env` (and in the hosting provider's env settings) and in `AIMode.tsx` (`process.env.NEXT_PUBLIC_GEMINI_API_KEY`). Update the console warning text.
- Next inlines `NEXT_PUBLIC_*` at **build** time, so the variable must be present wherever `next build` runs (CI/host), not at runtime.
- ⚠️ Security note (unchanged from today, but worth deciding consciously): with no API routes, the Gemini key ships in the public JS bundle and anyone can extract it. Mitigations that stay within "static only": restrict the key in Google AI Studio / Cloud Console by HTTP referrer (your domain) and API, and set quotas. If that's not enough later, a proxy would need a separate serverless function outside this Next app.
- Consider lazy-loading `@google/genai` (`await import("@google/genai")` on first message, or `next/dynamic` for `AIMode`) so it isn't in the `/ai` initial bundle.

## 8. Phase 8 — Hosting & routing behaviour

- Output: `out/index.html`, `out/dev/index.html`, `out/hacker/index.html`, `out/ai/index.html`, `out/404.html`, plus `public/` contents and `_next/static/`.
- Today's SPA likely relies on a host-level "rewrite everything to `/index.html`" rule. **Remove that rewrite** — with static export each route has its own HTML file, and a catch-all rewrite would hide the 404 page. Configure the host to serve `404.html` for unknown paths (Vercel/Netlify/Cloudflare Pages/GitHub Pages do this automatically).
- If deployed on Vercel, set framework preset to Next.js (it respects `output: "export"`) or "Other" with output dir `out`.
- Optional: add `src/app/sitemap.ts` (static; allowed in export mode) and keep `public/robots.txt` or convert to `app/robots.ts`.

## 9. Verification checklist

- [ ] `pnpm build` succeeds with `output: "export"` and no warnings about dynamic usage.
- [ ] `out/` contains one HTML file per route; open each with JS disabled → real content is present (not an empty shell).
- [ ] `pnpm preview` (serve `out/`) — click through `/`, `/dev`, `/hacker`, `/ai`, a bogus URL → 404 page.
- [ ] Direct load + hard refresh of `/dev/`, `/hacker/`, `/ai/` works (no SPA rewrite needed).
- [ ] No hydration warnings in the browser console on any route, in both themes.
- [ ] Theme: first visit (cleared storage), toggle, reload — no flash of wrong theme; matches previous behaviour.
- [ ] Navbar active-link state is correct on every route.
- [ ] Normal mode: floating navigation scroll-spy, Journey reader audio + `intro.vvt` subtitles + seek, project cards / dialogs.
- [ ] Dev mode file tree + README render; Hacker mode commands; AI mode sends a message with the key set and shows the warning without it.
- [ ] Fonts: Outfit and JetBrains Mono load with no layout shift (no request to `fonts.googleapis.com`).
- [ ] Hotjar loads only after first interaction.
- [ ] `/llms.txt`, `/robots.txt`, `/site.webmanifest`, favicons, `/audio/*`, `/images/*` served.
- [ ] Lighthouse on `/` — compare against the current Vite build (expect better FCP/LCP and SEO now that HTML is pre-rendered).
- [ ] `pnpm lint` passes.

## 10. Suggested commit sequence on `main`

1. `Add Next.js config and scaffold app router` (Phases 1–2; Vite still present but unused paths)
2. `Replace react-router with next/link and usePathname` (Phase 3)
3. `Make theme and client components prerender-safe` (Phase 4)
4. `Move fonts, metadata and Hotjar into root layout` (Phase 5)
5. `Remove Vite tooling and update lint, tsconfig, README, llms script` (Phase 6)
6. `Rename Gemini env var for Next.js` (Phase 7)
7. Host config change (Phase 8) — done in the hosting dashboard together with the first deploy.

Rough effort: ~half a day to a day; the only non-mechanical parts are the theme/hydration fixes (Phase 4) and the host rewrite change (Phase 8).

---

## Outcome — where the implementation differs from the plan

- **Next.js 16.5.3 + React 19.3** (not 14/15). Type fixes needed for React 19: `JSX.Element` → `React.JSX.Element`, and a ref callback that returned a value.
- **Theme** now uses `useSyncExternalStore` against the `light` class on `<html>` (the DOM is the source of truth) instead of `useState` + effects. Default is **light** for first-time visitors, in both the inline script and React.
- **`NormalMode` is a client component** (`"use client"`). Its sections pass event handlers (`onError` on `<img>`) to DOM elements, which Server Components can't do. It is still fully pre-rendered to HTML.
- **Prefetch workaround:** Next 16's static export writes route prefetch data as `dev/__next.dev/__PAGE__.txt`, but the client router requests `dev/__next.dev.__PAGE__.txt`. On a static host that's a 404, and links fall back to full page loads. `scripts/flatten-segment-prefetch.mjs` runs as `postbuild` and also writes the flat file names. Remove it once Next fixes this.
- **ESLint** now uses `eslint-config-next` (core-web-vitals + typescript). Off: `no-img-element` (static export has no image optimizer), `no-unescaped-entities` and `no-explicit-any` (existing code). Two existing warnings remain.
- `tsx` is now a devDependency, so `generate-llms` no longer downloads it on every build.
- `postcss.config.js` → `postcss.config.mjs`; `tailwind.config.ts` uses an `import` instead of `require`.
- `og:image` stays a relative `<meta>` tag in the layout, because the production URL isn't in the repo. Add `metadataBase` in `src/app/layout.tsx` and move it to `metadata.openGraph.images` once you want absolute URLs.

## Cloudflare deployment

Settings to change in the Cloudflare dashboard (Workers & Pages → the project → Settings):

1. **Build command:** `pnpm run build` (or `npm run build`). Don't use the "Next.js (Static HTML Export)" preset's `npx next build`: it skips `prebuild` (llms.txt) and `postbuild` (prefetch fix).
2. **Build output directory:** `dist` → **`out`**.
3. **Framework preset:** None. Don't pick plain "Next.js": that's the SSR/`next-on-pages` path, which this project deliberately doesn't use.
4. **Environment variables** (Production *and* Preview): rename `VITE_GEMINI_API_KEY` → **`NEXT_PUBLIC_GEMINI_API_KEY`**. It is read at **build** time, so a redeploy is needed after changing it.
5. **Node version:** the repo now has `.node-version` (22), which the Pages build image picks up. Next 16 needs Node ≥ 20.9. If you set `NODE_VERSION` in the dashboard, make it 22 too, or delete it.
6. **SPA fallback / redirects:** nothing in the repo, and nothing should be added. Pages serves `out/404.html` with a 404 status for unknown paths, and `/dev` redirects to `/dev/` automatically. If you added a `/* /index.html 200` rule anywhere, remove it.
7. **Gemini key restrictions:** in Google Cloud/AI Studio, restrict the key by HTTP referrer to your production domain and your `*.pages.dev` preview domain. A local test from `http://localhost:4173` got `403 PERMISSION_DENIED`. The request reached Google with the key, so it's a key restriction or permission, not a code problem.

If the project is deployed as a **Worker with static assets** (wrangler) instead of Pages, use:

```jsonc
// wrangler.jsonc
{
  "name": "<project>",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./out",
    "not_found_handling": "404-page",
    "html_handling": "auto-trailing-slash"
  }
}
```
with build command `pnpm run build` and deploy command `npx wrangler deploy`.

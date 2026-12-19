# SEO & GEO Audit and Plan

> **Status (2026-12-19):** all in-repo items are implemented. See section 8 for what's left for you.
> **Audited:** 2026-12-19, against the live site `https://ahmed0saber.pages.dev` and the repo at commit `e79c5ee`. **Updated** the same day with your positioning decisions (section 2).
> **Goal:** Show up in Google/Bing results and in AI answers (ChatGPT, Claude, Perplexity, Gemini, Google AI Overviews, Copilot) when someone looks for a **software engineer** or **frontend engineer/developer**, either **in Egypt** or **remote, worldwide**.

---

## 1. Summary

The technical base is good: every route is static HTML, the homepage ships about 2,300 words of real pre-rendered text, images have `alt` text, `llms.txt` exists, and AI crawlers (GPTBot, ClaudeBot, PerplexityBot) get a `200`.

What's holding the site back is **positioning and signals, not tech**:

1. **The page never states the role and markets you want to be found for.** The title is `Ahmed Saber | Portfolio`, the description is a generic "Welcome to my portfolio!", and the headline is "Front-End Developer & Instructor". "Software Engineer" appears only as a certificate name, and "remote" only inside job locations.
2. **Search engines and LLMs can't tell which Ahmed Saber you are.** It's a very common name, and there is no structured data (`Person` JSON-LD), no canonical URL, and no `metadataBase`. ~~No photo, and a 32×32 favicon as the OG image~~: **the assets are fixed now** (section 4, "Done").
3. **No sitemap, no canonical URLs, and three near-empty or duplicate pages** (`/ai`, `/hacker`: 24 words each; `/dev`: a duplicate of the homepage) all share the homepage's description.
4. **A visible `// TODO` sits in your current job** (V For Technology). That's what visitors and LLMs read first.

Fixing 1–4 takes about a day (Phases 1–2). Ranking for competitive terms like "frontend engineer Egypt" then depends on **off-site authority** (Phase 4), which matters even more for GEO than for classic SEO.

**Domain:** staying on `ahmed0saber.pages.dev` for now. That's fine for SEO. Every URL in this plan uses it, set once as `siteUrl`. If you move to a custom domain later: change `siteUrl`, 301-redirect `*.pages.dev` to it with Cloudflare Bulk Redirects, and add the new property in Search Console.

---

## 2. Positioning rules (your decisions)

**Voice: lead with demand.** The site presents you as an engineer whose work speaks for itself, not as someone looking for work. Teams and businesses come to you, and you decide which opportunities to take.

| Where | What goes there | What doesn't |
|---|---|---|
| **Visible content** (hero, sections, FAQ) | Track record, impact, who you've worked with ("Trusted by teams in Egypt, Saudi Arabia and the UAE"), how you work, a neutral contact section ("Let's Connect") | "Hire me", "available for hire", "freelancer", "looking for a job", "open to work" |
| **Metadata** (`<meta description>`, OG/Twitter, JSON-LD, `llms.txt`) | "Open to new opportunities and collaborations", "works remotely with teams worldwide" | "Freelancer", "hire me" |

**Hero heading (H2):** `Front-End Developer & Instructor` → **`Front-End Software Engineer`**. Teaching, mentoring, and content creation move into the description and the Journey section, where they support authority instead of diluting the title.

**One positioning line**, used word for word on the site description, LinkedIn headline, GitHub bio, dev.to, Medium, and YouTube About:
> **Front-End Software Engineer · React, Next.js & TypeScript · Based in Egypt, working with teams worldwide**

> **Trade-off to know about:** without "hire"/"freelance" in the visible copy, you won't target queries like "hire React developer Egypt". You'll still match the bigger role queries ("frontend engineer Egypt", "remote Next.js engineer"), and LLMs will still pick up "open to opportunities" from the metadata, JSON-LD, and `llms.txt`.

---

## 3. Target queries (keyword map)

| Intent | Example queries | Where to target it |
|---|---|---|
| Brand / navigational | `Ahmed Saber`, `ahmed0saber`, `Ahmed Saber software engineer` | `<title>`, H1, JSON-LD `name` + `alternateName`, `sameAs` |
| Role + location (Egypt) | `frontend engineer Egypt`, `software engineer Egypt`, `React engineer Cairo`, `Next.js developer Egypt` | Title, meta description, hero, Quick facts, JSON-LD `address` |
| Role + remote / international | `remote frontend engineer`, `remote Next.js engineer`, `frontend engineer working with international teams` | Hero subtitle ("working with teams worldwide"), experience entries (Remote · Saudi Arabia / UAE), metadata |
| Skill-specific (long tail) | `React TypeScript engineer`, `web accessibility frontend engineer`, `micro-frontends engineer` | Skills copy, project descriptions, articles |
| AI-answer prompts | "Who are notable frontend engineers in Egypt?", "Recommend a frontend engineer experienced with Next.js in Egypt", "Who is Ahmed Saber the software engineer?" | `llms.txt`, Quick facts, FAQ, matching bios across platforms, third-party mentions |

**Titles to use:** "Software Engineer" / "Front-End Software Engineer" as the main title (what international companies use), with "frontend developer" kept in body copy because Egyptian searches lean that way. Use them naturally. Don't stuff keywords.

---

## 4. Done in this update

| Item | Files |
|---|---|
| Favicons now use your photo: a tight crop on your face, round with transparency for the 16/32px PNGs and the `.ico` (16–64px), and square for Apple/Android, since those platforms round the corners themselves. The filenames didn't change, so `layout.tsx` and `site.webmanifest` pick them up as they are | `public/favicon.ico`, `public/favicon-16x16.png`, `public/favicon-32x32.png`, `public/apple-touch-icon.png`, `public/android-chrome-192x192.png`, `public/android-chrome-512x512.png` |
| A web-optimized headshot (800×800 WebP, 35 KB) for the hero, JSON-LD `image`, and the OG card | `public/images/ahmed-saber.webp` |
| A business-card OG image, 1200×630 JPEG, 88 KB (under WhatsApp's ~300 KB preview limit): photo, name, "Software Engineer · Frontend", stack chips, "Based in Egypt · Collaborating with teams worldwide", "Open to new opportunities & collaborations", URL | `public/og.jpg` |
| The HTML source of the card, with the re-render command in a comment at the top | `scripts/og-card.html` |

The old icons are backed up outside the repo, and git has them too. `pic.jpg` at the repo root is the source photo. Either keep it out of git (add it to `.gitignore`) or move it to `assets/`, since the site doesn't serve it.

**Not wired up yet:** `og.jpg` isn't referenced in the metadata. That happens in Phase 1, step 2. Browsers cache favicons hard, so after deploying, check them in a private window.

---

## 5. Findings

Severity: 🔴 critical · 🟠 high · 🟡 medium · ⚪ low · ✅ fixed

### 5.1 On-page metadata: `src/app/layout.tsx`

| # | Sev | Finding | Evidence |
|---|---|---|---|
| M1 | 🔴 | The title has no role or location keywords | `const title = "Ahmed Saber \| Portfolio"` |
| M2 | 🔴 | The meta description is generic and has no keywords; every page inherits it | `"Welcome to my portfolio! Here you'll find my latest projects and blog posts."` (also wrong: there's no blog) |
| M3 | 🔴 | No `metadataBase`, so there's no canonical URL and no absolute OG URLs | No `alternates.canonical` in the live HTML |
| M4 | 🟠 | The OG image is a relative `/favicon-32x32.png` set by hand in `<head>` | **The asset exists now (`public/og.jpg`). It still needs wiring.** |
| M5 | 🟠 | Twitter card is `summary`, with no image | Live HTML |
| M6 | 🟡 | No `keywords`, `og:url`, `og:locale`, `og:site_name`, or `profile:*` OG fields | Live HTML |
| M7 | ⚪ | `site.webmanifest` has empty `name`/`short_name` | `public/site.webmanifest` |

### 5.2 Indexing and crawl

| # | Sev | Finding | Evidence |
|---|---|---|---|
| I1 | 🔴 | No sitemap | `/sitemap.xml` → 404 |
| I2 | 🟠 | `robots.txt` has no `Sitemap:` line | `public/robots.txt` |
| I3 | 🟠 | `/ai/` and `/hacker/` are near-empty (24 words, filled in on the client) but indexable, with duplicate descriptions | Word counts from the live HTML |
| I4 | 🟠 | `/dev/` repeats the homepage content (816 words) with no canonical | Live HTML |
| I5 | 🟡 | Not verified: Google Search Console / Bing Webmaster Tools setup and index coverage | Can't be checked from the repo |
| I6 | 🟡 | Check Cloudflare **Security → Bots → "Block AI bots"** and **"Managed robots.txt"**. They can block AI crawlers by IP even though a user-agent test returned 200 | Dashboard setting |

### 5.3 Structured data (most important for GEO)

| # | Sev | Finding |
|---|---|---|
| S1 | 🔴 | No JSON-LD at all. You need `Person` + `WebSite` + `ProfilePage` to give the entity `name`, `alternateName`, `jobTitle`, `address`, `knowsAbout`, `alumniOf`, `worksFor`, `hasCredential`, `image`, and `sameAs` |
| S2 | 🟡 | Projects, articles, and YouTube playlists could carry `SoftwareApplication`/`Article`/`CreativeWork` items linked to the `Person` |

### 5.4 Content and positioning

| # | Sev | Finding | Evidence |
|---|---|---|---|
| C1 | 🔴 | A visible placeholder in the current role | `src/data/experience.tsx:8-9`: `"// TODO: add description here"`, also in `llms.txt` |
| C2 | 🟠 | Nothing shows the international reach that makes companies seek you out (remote teams in Saudi Arabia and the UAE, a 43K LinkedIn audience, years of teaching) | Hero and description |
| C3 | 🟠 | The hero H2 is "Front-End Developer & Instructor". **Decision: "Front-End Software Engineer"** | `src/data/developer-details.tsx` |
| C4 | 🟠 | No years-of-experience figure. You've worked professionally since April 2022, so "4+ years" | The word "years" appears 0 times |
| C5 | ✅ | No profile photo. **Fixed:** headshot asset added. It still needs placing in the hero (Phase 3) | `public/images/ahmed-saber.webp` |
| C6 | 🟡 | No Quick facts / FAQ block. LLMs quote short, self-contained factual statements | — |
| C7 | 🟡 | Project descriptions don't name your role, the problem, or a measurable result | `src/data/projects.tsx` |
| C8 | ⚪ | The footer says `© 2025` | `src/components/layout/Footer.tsx:6` |

### 5.5 Performance / Core Web Vitals

| # | Sev | Finding | Evidence |
|---|---|---|---|
| P1 | 🟠 | 29 `<link rel="preload" as="image">` for below-the-fold images (skills, projects, YouTube). React preloads `<img>` tags that don't have `loading="lazy"`, and Cloudflare turns them into Early Hints. They compete with the LCP element | Response `Link:` header; only `BooksSection` lazy-loads |
| P2 | 🟡 | The homepage HTML is about 342 KB | `curl` size |
| P3 | ⚪ | Every section is `"use client"`. It still pre-renders, but the JS cost goes up | `src/components/modes/NormalMode.tsx` |

### 5.6 GEO / AI readiness

| # | Sev | Finding |
|---|---|---|
| G1 | 🟠 | `llms.txt` is written for *developers of this repo* ("Tech Stack", "Architecture & Data"). It should be written for *an AI answering "who is this engineer?"* |
| G2 | 🟠 | `llms.txt` contains the `// TODO` placeholder and states neither location nor openness to opportunities |
| G3 | 🟡 | No `llms-full.txt` and no long-form `/about` or `/resume` page |
| G4 | 🟠 | Bios don't match across sources (GitHub: "working as a frontend web developer"; site: "Front-End Developer & Instructor"). LLMs trust facts that agree across several independent sources |
| G5 | 🟠 | Few third-party pages describe "Ahmed Saber, software engineer from Egypt" |

---

## 6. Plan

### Phase 1: Quick wins (half a day; biggest impact)

1. **Fix the placeholder (C1).** Fill in the description and responsibilities for V For Technology in `src/data/experience.tsx`, then run `pnpm generate-llms`.
2. **Rewrite the metadata (M1–M6)** in `src/app/layout.tsx`. "Open to opportunities" lives here, not in the visible copy:
   ```ts
   const siteUrl = "https://ahmed0saber.pages.dev";
   const title = "Ahmed Saber — Front-End Software Engineer | Egypt & Remote";
   const description =
     "Front-end software engineer in Egypt with 4+ years building fast, accessible web apps in React, Next.js & TypeScript. Open to opportunities & collaborations."; // ≤160 chars, enforced on prebuild

   export const metadata: Metadata = {
     metadataBase: new URL(siteUrl),
     title: { default: title, template: "%s | Ahmed Saber" },
     description,
     alternates: { canonical: "/" },
     authors: [{ name: "Ahmed Saber", url: siteUrl }],
     creator: "Ahmed Saber",
     keywords: ["software engineer", "front-end software engineer", "frontend engineer",
       "frontend developer", "React", "Next.js", "TypeScript", "Egypt", "Cairo", "remote"],
     openGraph: {
       type: "profile", url: "/", siteName: "Ahmed Saber", locale: "en_US",
       title, description, firstName: "Ahmed", lastName: "Saber", username: "ahmed0saber",
       images: [{ url: "/og.jpg", width: 1200, height: 630,
                  alt: "Ahmed Saber — Front-End Software Engineer, based in Egypt" }],
     },
     twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
     robots: { index: true, follow: true, "max-image-preview": "large" },
     // icons: unchanged; the files at the same paths now contain the photo
   };
   ```
   - Delete the hand-written `<meta property="og:image" content="/favicon-32x32.png" />` from `<head>`.
   - Google truncates titles at about 60 characters. Shorter option if you want: `Ahmed Saber — Software Engineer | Egypt & Remote`.
   - "4+ years" counts from April 2022. Compute it at build time so it never goes stale.
   - After deploying, check the card with the LinkedIn Post Inspector and the Facebook Sharing Debugger. They also refresh old cached previews.
3. **Update the hero (C2–C4)** in `src/data/developer-details.tsx`:
   - `title`: `"Front-End Software Engineer"`.
   - `description`, in a confident, demand-led voice. For example:
     > "I build fast, accessible web products with React, Next.js and TypeScript. For 4+ years I've worked with product teams in Egypt, Saudi Arabia and the UAE, and I've mentored hundreds of developers through teaching, open source and content."

     (Check the "hundreds" figure before you use it. Only state numbers you can stand behind.)
   - Under it, a subtle location line, not a call to action: "📍 Based in Egypt · Working with teams worldwide".
4. **Add a sitemap (I1).** Create `src/app/sitemap.ts`. It works with `output: "export"` as long as it's static, so **don't** use `new Date()` (that makes the route dynamic and breaks the export). Use a fixed date string or a build-time constant:
   ```ts
   import type { MetadataRoute } from "next";
   export const dynamic = "force-static";
   const base = "https://ahmed0saber.pages.dev";
   export default function sitemap(): MetadataRoute.Sitemap {
     return [
       { url: `${base}/`, lastModified: "2026-12-19", changeFrequency: "monthly", priority: 1,
         images: [`${base}/images/ahmed-saber.webp`] },
       // Not /dev/: it canonicalizes to "/".
     ];
   }
   ```
5. **Update robots (I2).** Use `User-agent: *` / `Allow: /`, plus `Sitemap: https://ahmed0saber.pages.dev/sitemap.xml`. Name AI bots explicitly as allowed (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `Bingbot`) to make the intent clear.
6. **Handle the thin and duplicate pages (I3, I4):** `/ai/` and `/hacker/` get `robots: { index: false, follow: true }`; `/dev/` gets `alternates: { canonical: "/" }`. Give each page a unique `description`.
7. **Search consoles (I5):** verify the site in Google Search Console (an HTML-file or meta-tag method works on `pages.dev`) and Bing Webmaster Tools (it can import from GSC). Submit the sitemap and request indexing for `/`. Bing feeds ChatGPT search and Copilot.
8. **Cloudflare bot settings (I6):** make sure "Block AI bots" is **off** and "Managed robots.txt" isn't adding `Disallow` rules for AI crawlers.
9. **Manifest (M7):** set `name: "Ahmed Saber — Software Engineer"` and `short_name: "Ahmed Saber"`.

### Phase 2: Structured data and entity (half a day)

10. **Add `Person` + `WebSite` + `ProfilePage` JSON-LD (S1).** Generate it from `src/data/*` so it never drifts. Render it in `src/app/page.tsx` as `<script type="application/ld+json">`, using `JSON.stringify(data).replace(/</g, "\\u003c")` as the Next 16 docs recommend (`node_modules/next/dist/docs/app/guides/json-ld.md`). Openness to opportunities goes in `description` and `seeks`, never in visible copy:
    ```jsonc
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Person", "@id": "https://ahmed0saber.pages.dev/#person",
          "name": "Ahmed Saber", "alternateName": "ahmed0saber",
          "jobTitle": "Front-End Software Engineer",
          "description": "Front-end software engineer from Egypt (React, Next.js, TypeScript), working with teams worldwide. Open to new opportunities and collaborations.",
          "url": "https://ahmed0saber.pages.dev/",
          "image": "https://ahmed0saber.pages.dev/images/ahmed-saber.webp",
          "email": "mailto:…",
          "address": { "@type": "PostalAddress", "addressCountry": "EG" },
          "worksFor": { "@type": "Organization", "name": "V For Technology" },
          "alumniOf": [{ "@type": "CollegeOrUniversity", "name": "Kafr El-Sheikh University" }],
          "knowsAbout": ["Software Engineering","Frontend Engineering","React","Next.js","TypeScript",
                         "JavaScript","Tailwind CSS","Web Accessibility","Micro-frontends","Node.js"],
          "knowsLanguage": ["ar","en"],
          "hasCredential": [ /* from certifications.tsx: EducationalOccupationalCredential */ ],
          "seeks": { "@type": "Demand", "description": "Software engineering opportunities and collaborations, remote or in Egypt" },
          "sameAs": ["https://github.com/ahmed0saber","https://www.linkedin.com/in/ahmed0saber/",
                     "https://youtube.com/@ahmed0saber","https://dev.to/ahmed0saber",
                     "https://ahmed0saber.medium.com","https://t.me/ahmed0saber_channel"]
        },
        { "@type": "WebSite", "@id": "https://ahmed0saber.pages.dev/#website",
          "url": "https://ahmed0saber.pages.dev/", "name": "Ahmed Saber",
          "publisher": { "@id": "https://ahmed0saber.pages.dev/#person" } },
        { "@type": "ProfilePage", "url": "https://ahmed0saber.pages.dev/",
          "mainEntity": { "@id": "https://ahmed0saber.pages.dev/#person" }, "dateModified": "2026-12-19" }
      ]
    }
    ```
    Then check it with Google's Rich Results Test and validator.schema.org.
11. **Optional (S2):** add `SoftwareApplication` items for projects and `Article` items for writing, with `author: {"@id": "#person"}`.

### Phase 3: Content for people and LLMs (1–2 days)

12. **Headshot in the hero (C5):** `public/images/ahmed-saber.webp` with `alt="Ahmed Saber, front-end software engineer"`, `width`/`height` set, and `fetchPriority="high"` (it will be the LCP element).
13. **Add a "Quick facts" block.** Short, factual, easy to quote, and demand-led (no "available" wording):
    - **Name:** Ahmed Saber (ahmed0saber)
    - **Role:** Front-End Software Engineer
    - **Based in:** Egypt (UTC+2)
    - **Teams worked with:** product teams in Egypt, Saudi Arabia, and the UAE (remote and hybrid)
    - **Experience:** 4+ years professionally (since 2022), building software since 2014
    - **Core stack:** React, Next.js, TypeScript, Tailwind CSS, Node.js
    - **Community:** instructor at EraaSoft, YouTube educator, open-source contributor, 43K+ LinkedIn followers
14. **Add an FAQ section** (plus `FAQPage` JSON-LD). Google rarely shows FAQ rich results for personal sites anymore, but LLMs use Q&A text a lot. Phrase the questions the way a company researching you would:
    - "What does Ahmed Saber specialize in?"
    - "Where is Ahmed Saber based, and which international teams has Ahmed worked with?" (yes: Valinteca, Dubai; V For Technology, Saudi Arabia)
    - "What kind of products has Ahmed Saber built?" (e-commerce, ed-tech, real-time apps, PWAs)
    - "How does Ahmed approach performance and accessibility?"
    - "What's the best way to reach Ahmed Saber?" (points to the existing Let's Connect section; a neutral contact route, not a pitch)
15. **Improve the project and experience copy (C7):** your role, the problem, the stack, and one measurable result for each project. Name the domain for each experience entry (e-commerce, ed-tech, real-time with Socket.IO, i18n with next-intl).
16. **Rewrite `llms.txt` (G1, G2).** Change `scripts/generate-llms.ts` so it:
    - Opens with a 3–4 sentence summary: name, "Front-End Software Engineer", Egypt, works with teams worldwide, 4+ years, stack, and **"Open to new opportunities and collaborations"** (machine-facing, so this is the right place for it).
    - Adds the Quick facts and the FAQ answers.
    - Moves the "Tech Stack / Architecture of this website" part to the end or to the README.
    - Also writes **`llms-full.txt`**, with the journey, every project, articles, YouTube playlists, and certifications.
17. **Optional: a `/resume/` page.** A plain, text-first page titled "Ahmed Saber — Front-End Software Engineer", with a PDF download. It gives the sitemap a second strong URL.
18. **Small fixes:** footer year (C8, computed at build time).

### Phase 4: Off-site authority (ongoing; the main lever for GEO)

AI assistants recommend people they see **described the same way on many independent sites**. That fits a demand-led position well: authority signals bring the opportunities to you.

19. **Make your profiles match (G4).** Use the positioning line (section 2) and the portfolio URL in the LinkedIn headline and About, GitHub bio and profile README, dev.to, Medium, the YouTube About page, Telegram, and Facebook. On LinkedIn, the recruiter-only "Open to work" setting (not the public green frame) matches your "metadata only" rule.
20. **Earn third-party mentions (G5):**
    - Write and speak: keep publishing on EqraaTech, dev.to, and Medium, with the same one-line bio and portfolio link in every author box. Give meetup talks (GDG Cairo, Egypt JS) and do podcast appearances.
    - Open source: maintainer and contributor pages (Glide.js, TheAlgorithms) and your own libraries' READMEs, linking back.
    - Ask EraaSoft, Valinteca, and V For Technology for an instructor/team page or testimonial that links to the portfolio.
    - Curated lists: open PRs to "Egyptian developers" / "Arab tech creators" GitHub lists.
    - Optional and low-key: a profile on curated networks (Wellfound, Arc) is fine. Skip freelance marketplaces (Upwork, Contra, Fiverr), since they contradict the positioning.
21. **Use your audience:** add the portfolio link to YouTube video descriptions, the channel About page, the Telegram channel description, and course pages.
22. **Wikidata (optional, later):** once enough independent sources exist (talks, articles about you), a Wikidata item with `sameAs` links strongly helps entity resolution. Don't create it without real citations.

### Phase 5: Performance hygiene (1–2 hours)

23. **P1:** add `loading="lazy"` and `decoding="async"` to every below-the-fold `<img>` (`SkillsSection`, `ProjectCard`, `YouTubeSection`, and the others). Load only the hero headshot eagerly. That removes the 29 image preloads.
24. Run Lighthouse / PageSpeed Insights on mobile before and after. Targets: LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Set `width`/`height` on every image.

---

## 7. Measuring results

| What | Tool | Check |
|---|---|---|
| Indexing and queries | Google Search Console → Performance, filtered by query (`software engineer`, `frontend`, `egypt`, `remote`, `Ahmed Saber`) | Weekly for the first month, then monthly |
| Bing (feeds ChatGPT search and Copilot) | Bing Webmaster Tools | Monthly |
| Structured data | Rich Results Test, Search Console "Enhancements" | After each deploy that touches JSON-LD |
| Share previews | LinkedIn Post Inspector, Facebook Sharing Debugger | After Phase 1 |
| AI visibility | Ask ChatGPT (with search), Perplexity, Claude, Gemini, and Copilot the same 5 prompts each month and record whether you're named and which sources they cite. Prompts: *"Who is Ahmed Saber the software engineer?"*, *"Notable frontend engineers in Egypt"*, *"Frontend engineers in Egypt experienced with Next.js"*, *"ahmed0saber"*, *"Egyptian software engineers who teach frontend on YouTube"* | Monthly |
| AI crawler visits | Cloudflare → AI Crawl Control / bot analytics | Monthly |
| Core Web Vitals | PageSpeed Insights (mobile) | After Phase 5, then quarterly |

**Realistic expectations:** brand queries should improve within 2–4 weeks of Phases 1–2. Generic queries ("frontend engineer Egypt", "remote Next.js engineer") are competitive and depend mostly on Phase 4. Expect months, not weeks.

---

## 8. Checklist (in order)

Every in-repo item is now implemented, verified with `pnpm build` and checked in the browser. What's left needs your accounts, or ongoing effort.

- [x] Decisions: stay on `pages.dev`, demand-led voice, "Front-End Software Engineer" heading, opportunities in metadata only
- [x] Photo favicons, headshot WebP, business-card `og.jpg` (+ `scripts/og-card.html`)
- [x] `pic.jpg` added to `.gitignore`
- [x] C1: V For Technology description and responsibilities, **drafted from the job's tech list. Please review** them in `src/data/experience.tsx`
- [x] M1–M6: title, description, keywords, `metadataBase`, canonical, OG `profile` + `og.jpg`, Twitter large card; old `og:image` tag removed
- [x] C2–C4: hero photo, "Front-End Software Engineer", demand-led description, "4+ years" (computed), location line
- [x] I1: `src/app/sitemap.ts`. Static, only `/` (`/dev/` canonicalizes to it), with image entries
- [x] I2: `src/app/robots.ts` with the `Sitemap:` line and explicit AI-bot allows (`public/robots.txt` removed)
- [x] I3/I4: `/ai/` and `/hacker/` are noindex with self-canonicals, `/dev/` canonicalizes to `/`, every page has a unique description, and the 404 page is noindex with no canonical
- [x] M7: manifest name, description, and theme color
- [x] S1: `Person` / `WebSite` / `ProfilePage` / `FAQPage` JSON-LD, generated from `src/data` (`src/lib/structured-data.ts`)
- [x] Quick facts ("At a Glance", after the hero) and FAQ (before Let's Connect, with a FAQ nav item)
- [x] `llms.txt` rewritten in the third person with "open to opportunities"; `llms-full.txt` added (both written on `prebuild`)
- [x] P1: below-the-fold images lazy-loaded. Image preloads went from 29 to 1 (the hero photo)
- [x] C8: footer year and navbar "Last updated" are derived from `lastUpdated` in `src/data/profile.ts`
- [ ] **You:** deploy, then verify in Google Search Console and Bing Webmaster Tools and submit `sitemap.xml`
- [ ] **You:** Cloudflare: "Block AI bots" off; "Managed robots.txt" not adding `Disallow` rules
- [ ] **You:** after deploying, check the JSON-LD in the Rich Results Test and the share card in the LinkedIn Post Inspector and Facebook Sharing Debugger
- [ ] **You:** add measurable results to project descriptions (C7). Only you know the real numbers
- [ ] **You:** use the positioning line on LinkedIn, GitHub, dev.to, Medium, and YouTube; earn third-party mentions (Phase 4)
- [ ] Optional: a `/resume/` page with a PDF; `SoftwareApplication`/`Article` JSON-LD (S2)
- [ ] Monthly AI-visibility check (section 7)

### Maintenance

- **When content changes:** bump `lastUpdated` in `src/data/profile.ts`. That one constant drives the sitemap date, the navbar, the footer year, and the years-of-experience count.
- **When facts change** (role, employer, stack, FAQ): edit `src/data/profile.ts` or the other `src/data/*` files. Metadata, JSON-LD, the visible sections, and both llms files all follow.
- **When the OG card changes:** edit `scripts/og-card.html` and re-render it with the command in its header comment.

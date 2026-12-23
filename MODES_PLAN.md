# Plan: four new modes

The portfolio has Normal, Dev, Hacker and AI modes. This plan adds four more, one at a time. Each one ships on its own.

| Order | Mode      | Route         | For                                      | Size            | Status      |
| ----- | --------- | ------------- | ---------------------------------------- | --------------- | ----------- |
| 1     | Recruiter | `/recruiter/` | Hiring managers with 30 seconds          | Small           | Built       |
| 2     | Story     | `/story/`     | Mobile visitors and people sharing a link | Medium          | Built       |
| 3     | Desktop   | `/desktop/`   | Developers; a showpiece                  | Medium to large | Not started |
| 4     | Game      | `/game/`      | Visitors who like to explore             | Large           | Not started |

Desktop comes before Game because it is smaller and shows every section. Game is last because it is the riskiest.

## Rules for every mode

- **Content comes from `src/data` or the catalog in `src/lib/portfolio.ts`.** No copied text inside a mode.
- **Static only.** The site is a static export, so no server features.
- **Own route, own bundle.** A mode's code must not load on the other pages.
- **Positioning rule** (`src/data/profile.ts`): visible copy talks about track record. "Open to opportunities" stays in machine-facing text only.
- **Light and dark themes, mobile and desktop, keyboard and screen reader.** Motion respects `prefers-reduced-motion`.
- **No new dependencies** unless a phase below says why.

## Checklist for adding a mode

1. `src/app/<mode>/page.tsx`: metadata with a self-canonical URL and `robots: { index: false, follow: true }`. The homepage stays the one page to rank, so the sitemap does not change.
2. `src/components/modes/<Mode>Mode.tsx`: the UI. Offset the content by `pt-[122px]` for the fixed header.
3. `src/components/layout/Navbar.tsx`: one entry in `modes`. The "Back to Normal Mode" bar then appears on its own.
4. Copy that lists the modes: `src/data/projects.tsx` (Developer Portfolio), the products answer in `src/data/profile.ts`, and `README.md`.
5. `pnpm lint` and `pnpm build`. The build also regenerates `llms.txt`, `llms-full.txt` and `knowledge.json`.
6. After deploying, copy the new knowledge to the AI proxy's index: `npm run seed` in the proxy.

**Navbar space:** the modes are in one dropdown on every screen size, labelled with the current mode, so more can be added.

## Phase 1: Recruiter mode

One page that answers "who is this, and is it a fit?", laid out as a short résumé.

- **Header:** name, job title, location and time zone, email, LinkedIn, GitHub and portfolio links.
- **Action:** "Email me". There is no print button, but the browser's own print still gives a clean copy.
- **At a glance:** the quick facts that the header doesn't already show.
- **Experience:** every job, with its first three responsibilities.
- **Projects:** the first four, without this site, each with a link and its main tech.
- **Skills:** the first 12 of each category. They are already ordered by demand.
- **Education and certifications:** one line each, with verification links.
- **Print:** always light, no navbar, banner or button, A4 and Letter, no job or project split across pages.

The page is a server component, so all the text is in the HTML.

**Done when:** it reads well at 375px and on desktop in both themes, prints on two pages from either theme, and lint and build pass.

**Later, if wanted:** a job-description matcher that asks the AI proxy how the experience fits a pasted job post. It needs a proxy change, so it is not part of this phase.

## Phase 2: Story mode

The whole portfolio as full-screen slides, in the style of social media stories.

- **Slides:** an intro, at least one slide for every section, one per project, then a closing slide with contact links. They are listed in `src/components/modes/story/slides.tsx`. The FAQ has no slide, because it repeats the others.
- **Length:** each slide is a summary that fits one screen without scrolling, on phones too. If one still doesn't fit, it is scaled down.
- **Display only:** nothing inside a slide is clickable, so a tap always moves the story.
- **Controls:** tap or click the left and right sides, swipe, arrow keys, Space to pause, and progress bars at the top.
- **Sound:** none. The recorded narration only covers the journey, so it stays in Normal mode.
- **Sharing:** `/story/#skills` opens that slide.
- **Reduced motion:** no autoplay and no slide animation.
- **Navbar:** the modes move into a dropdown in this phase, each with a one-line description.

**Done when:** every section has a slide, every slide fits one screen, and it works with touch, mouse and keyboard on phones and desktop.

## Phase 3: Desktop mode

A small operating system in the browser. Each section is an app.

- **Shell:** wallpaper, desktop icons, a taskbar with open windows, a start menu and a clock.
- **Windows:** open, focus, drag, resize, minimize, maximize and close. Built with pointer events and one reducer that holds position, size, order and state.
- **Apps:** a generic reader that renders any catalog section, so new sections show up on their own. Then special ones: Projects (image gallery), Terminal and Code (links to Hacker and Dev modes), Music (the journey narration) and Contact.
- **Mobile:** a phone-style home screen where apps open full screen. No dragging.
- **Accessibility:** windows are labelled regions, focus moves into a window when it opens and back when it closes, and everything a drag does also has a button or key.

**Done when:** every catalog section can be opened on desktop and mobile, and windows can't be lost off screen.

## Phase 4: Game mode

A small top-down pixel world. Each building is a section, and walking up to it opens its content.

- **Prototype first:** one map, a walking character, collisions and one building. Decide after that whether to continue.
- **Engine:** plain `<canvas>` with a fixed-step loop. A game library is only worth its size if the prototype proves too limited.
- **World:** a tile map in a typed data file, with buildings linked to catalog section keys. The avatar can start from the journey's pixel character.
- **Content:** opens in a normal HTML dialog above the canvas, so text stays readable, selectable and accessible.
- **Controls:** arrow keys or WASD and Enter; an on-screen pad on touch devices.
- **Goal:** visit every building, with progress saved in `localStorage`.
- **Way out:** a plain list of all buildings, so nobody has to play to reach the content.
- **Performance:** pause when the tab is hidden, and load the game code only on this route.

**Done when:** every section can be reached by keyboard, touch and the list, and it runs smoothly on a mid-range phone.

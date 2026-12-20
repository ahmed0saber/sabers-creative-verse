# Normal Mode: Sections Redesign Plan

Scope: five sections of Normal Mode ([NormalMode.tsx](src/components/modes/NormalMode.tsx)):
At a Glance, My Journey, Skills & Expertise, Certifications, Books I Enjoyed.

What's wrong today: almost every section has the same shape, a heading and then a `Carousel` of bordered cards. The page reads as one long row of sliders. Journey uses three stacked blocks, Skills uses six carousels plus a marquee, and Certifications and Books are text cards that look like everything else.

Goals:

1. Each section gets a layout of its own, so a visitor can tell them apart while scrolling.
2. Less vertical space: Journey and Skills should each end up about the height of one screen or less.
3. Details stay available but move behind one click (dialogs), so readers who skim aren't slowed down.
4. Nothing regresses on SEO, accessibility, dark/light themes, mobile, or the static export.

---

## Status (as built, branch `redesign/home-sections`)

All five sections are done. Where the build differs from the plan below:

| Section | Built | Differs from the plan |
|---|---|---|
| Skills | Editor-style file tabs (draggable when they overflow), one slider, "View all" modal | Doesn't remember the last tab. |
| At a Glance | Bento grid: role and photo, experience bar, community, Cairo clock and team map, stack logos | No availability line (visible copy must not say "open to opportunities"); labels are `<h3>`s instead of a `<dl>`; no count-up. |
| Books | One free-mode slider of covers with a 3D tilt, glare and parallax; full-screen details with Prev/Next | No shelves or multi-row grid (one row instead); no `takeaway` field; descriptions expanded to two sentences. |
| Certifications | Certificate-style cards with issuer monogram seals, sheen, "Verify" stamp, newest first, summary strip; a note that it's a selection, linking to LinkedIn | Kept as one slider, not a grid; no issuer logos or certificate images. |
| Journey | Level map with a pixel-art narrator, synced narration, proof links per year, collapsible full story | As planned (pixel-art option). |

Leftovers: `marquee.tsx` is unused; `Carousel` still has its own copy of the drag logic in `use-drag-scroll.ts`.

---

## Ground rules (all sections)

- **No new runtime dependencies.** Motion uses CSS transitions plus `tailwindcss-animate`, which is already installed. Radix Dialog is already used.
- **Data changes are additive only.** `journey`, `certifications`, `books` and `skills` are also read by Dev/Hacker/AI modes, `structured-data.ts`, `generateReadme.tsx`, `aiDataProcessor.tsx` and `scripts/generate-llms.ts`. New fields are optional, and no existing field is renamed or removed.
- **Crawlable content stays in the HTML.** Radix Dialog unmounts closed content. Text that matters for SEO (skill names, full journey story, book titles and authors) must also be rendered outside the dialog: in a `hidden` tab panel, a `<details>` element, or a visible caption.
- **Accessibility:** real `<button>`s, the WAI-ARIA tabs pattern for filters (roving tabindex, arrow keys), focus returns to the trigger when a dialog closes, and `prefers-reduced-motion` turns animations into instant changes.
- **Theme tokens only** (`bg-card`, `text-primary`, `border-border`…), checked in both themes.
- Each section ships as **its own commit**, so any one of them can be reverted alone.

### Shared primitives (do these first)

| Primitive | Where | Purpose |
|---|---|---|
| `CardDetailsDialog` gets a `trigger` prop | [card-details-dialog.tsx](src/components/ui/card-details-dialog.tsx) | Today the trigger is always the round Maximize button. Accept any element (book cover, cert card, "View all" button) via `asChild`. Existing callers stay as they are. |
| `GalleryDialog` (new) | `src/components/ui/gallery-dialog.tsx` | A dialog with **Prev/Next** buttons and arrow keys that steps through a list (books, certificates), with an "3 of 13" counter and URL-free state. Built on the same Radix Dialog. |
| `SegmentedTabs` (new) | `src/components/ui/segmented-tabs.tsx` | One-click filter strip with a sliding active indicator and count badges. Uses the tabs pattern. Used by Skills (and optionally Certifications). |
| `Carousel` gets a `headerActions` slot | [carousel.tsx](src/components/ui/carousel.tsx) | Lets a "View all" button sit next to the arrows without rebuilding the header. |

---

## 1. At a Glance → a "bento" grid of mini-visuals

**Today:** six identical icon-and-text cards in a 3-column grid ([QuickFactsSection.tsx](src/components/modes/normal/QuickFactsSection.tsx)).

**Idea:** an asymmetric bento grid where each tile *shows* its fact instead of only stating it. Tiles have different sizes and each has its own small visual.

```
lg (4 columns)
┌───────────────┬───────┬───────┐
│ ROLE  (2x2)   │ EXP   │ COMM. │
│ photo + title │ 4+ yrs│ 43K+  │
│ + "open to…"  ├───────┴───────┤
│               │ CORE STACK    │
├───────────────┴───────────────┤ (logo chips)
│ BASED IN + TEAMS (wide map)   │
│ Egypt pin → arcs to SA, UAE,  │
│ Qatar, India · live local time│
└───────────────────────────────┘
```

| Tile | Visual |
|---|---|
| **Role** (large) | Profile photo (`/images/ahmed-saber.webp`), job title in large type, small availability line. |
| **Experience** | Big number counting up once on first view ("4+ years"), and under it a thin bar from 2014 to now with a marker where professional work starts (2022). |
| **Based in + Teams** (merged, wide) | Simple inline SVG map (dot grid, no library). Egypt is pinned, with curved arcs to Saudi Arabia, UAE, Qatar, India, each labelled. A **live local clock** ("14:32 in Cairo, UTC+2") answers the question recruiters actually have: what time is it there. |
| **Core stack** | Row of logo chips reusing `/images/skills/*` icons, slightly overlapped. Hover spreads them apart. |
| **Community** | "43K+" in large type with LinkedIn/YouTube marks, and small chips for "Instructor" and "Open source". |

Details:

- Keep the `<dl>` semantics: each tile is a `<div>` with `<dt>`/`<dd>`, and the full `value` text stays in `<dd>` (the visuals are `aria-hidden` decoration). SEO and screen readers keep the exact same text as today.
- Data: add optional display fields to `QuickFact` in [profile.ts](src/data/profile.ts) (e.g. `highlight: "43K+"`, `span: "wide"`), or derive them in the component. `value` is unchanged, so llms.txt and the other modes don't change.
- Hover: a soft spotlight glow that follows the cursor (CSS variable set on pointermove). No tilt on touch devices.
- Mobile: 2 columns. Role and the map take the full width; the small tiles pair up.
- The clock renders on the client only (after mount) to avoid a hydration mismatch in the static export.

---

## 2. My Journey → a playable "level map" with a narrator avatar

**Today:** an audio player with a transcript, then a milestones carousel, then a references carousel ([JourneySection.tsx](src/components/modes/normal/JourneySection.tsx)). Three blocks of reading.

**Idea:** the story started in game development (Scratch, GameMaker, Construct 2, Kongregate), so tell it as a **game level**. One stage about one screen tall:

```
┌──────────────────────────────────────────────────────────┐
│                     ┌──────────────────────────────┐     │
│        (avatar)  ◀──│ 2017 · First Public Release  │     │
│         ▢▢          │ "Published my first game on  │     │
│        ▢▢▢▢         │  Kongregate, built with      │     │
│                     │  Construct 2."  [🔗 proof]   │     │
│                     └──────────────────────────────┘     │
│  ●────●────◉────○────○────○────○────○────★              │
│ <14  2014 2017 2018 2020 2021 2022 2023 Now              │
│  [▶ Play narration]   [◀] [▶]   [Read the full story ▾] │
└──────────────────────────────────────────────────────────┘
```

- **Path:** the 9 milestones as nodes on a path, like a world map in a platformer. Visited nodes fill in; "Now" is a star.
- **Avatar:** a small character standing on the current node. Clicking a node or Next makes it walk (CSS transform) to that node. A **speech bubble** shows that milestone's title and description.
- **Narration:** the existing MP3 and VTT cues stay. When the visitor presses Play, the avatar "talks" (a 2-frame mouth or bob animation), the bubble shows the current cue's text, and the avatar **walks to the matching milestone automatically** as the audio moves on. This replaces the separate transcript box.
  - Mapping: add an optional `audioStart` (seconds) to each `JourneyMilestone`. The active milestone is the last one whose `audioStart <= currentTime`.
- **References become "proof" items** inside the bubble of their year, rather than a separate carousel. Add an optional `year` to `JourneyReference` (Kongregate → 2014; Construct, itch.io, Pastebin, SoloLearn, first GitHub repo → 2020; ask-bin → 2021). The `references` array stays in place for the other modes.
- **Full story** sits in a `<details>` "Read the full story" at the bottom. It's collapsed for skimmers, but the text stays in the HTML for SEO.
- **Mobile:** the bubble stacks above the path; the path becomes a horizontal strip that scrolls to keep the current node in view; the avatar stays above it.
- **Reduced motion:** no walking animation; the avatar jumps to the node.
- **A11y:** the nodes are a tablist (`role="tab"`, arrow keys), the bubble is the tab panel, and an `aria-live="polite"` region announces milestone changes during playback.
- Reuse the VTT parsing and blob audio loading from [JourneyReaderWidget.tsx](src/components/modes/normal/components/JourneyReaderWidget.tsx) by moving it into a `useNarration()` hook.

**Avatar style (decision needed):**

| Option | Pros | Cons |
|---|---|---|
| **A. Pixel-art robot/character (recommended)** | Fits the game-dev origin story; built as an inline SVG/CSS sprite with no image assets; easy to animate. | Needs a small design pass. |
| B. Ahmed's photo in a circle with a speech bubble | No design work; personal. | Can't walk or animate, so it's less "unique". |
| C. Illustrated avatar of Ahmed | Most personal and polished. | Needs a commissioned or generated illustration asset. |

Estimated height: about 480px on desktop, down from about 1,100px today.

---

## 3. Skills & Expertise → one slider, one-click category tabs, "View all" dialog

**Today:** five category carousels plus an "Also experienced with" marquee ([SkillsSection.tsx](src/components/modes/normal/SkillsSection.tsx)), about 1,400px tall.

**Idea:** one carousel, with a tab strip on top that swaps the category in one click.

```
 ┌ frontend.tsx 27 ┐┌ backend.ts 12 ┐┌ testing.spec.ts 2 ┐┌ devops.yml 11 ┐┌ practices.md 11 ┐┌ more.txt 13 ┐
 └━━━━━━━━━━━━━━━━━┘
 [JS] [TS] [React] [Next] [HTML] [CSS] [Tailwind] …        2 / 27  (◀)(▶)   [View all 27 →]
```

- **Filter style:** a `SegmentedTabs` strip styled as **code-editor file tabs**, each category named as a file with a language-appropriate extension and a count badge. The active tab has a sliding underline. It's one click, it reads as a developer's portfolio, and it's not a dropdown. (Fallback if that feels too playful: plain pill segments with the same behavior.)
- **"More" tab** replaces the marquee: the 13 additional skills become one more category, shown as text chips because they have no icons.
- **Switching:** a short crossfade, and the carousel scrolls back to the start. The selected tab is remembered in `sessionStorage`.
- **"View all (N)"** opens a dialog listing *the selected category* as a responsive icon grid (4–8 columns). The tab strip is repeated inside the dialog, so the visitor can switch categories there too.
- **SEO:** render every category's tab panel and hide the inactive ones with the `hidden` attribute, so all skill names stay in the HTML. Hidden carousels measure themselves when shown, through their existing `ResizeObserver`.
- **A11y:** tabs pattern (Left/Right between tabs, Home/End); the panel is labelled by its tab.
- Needs the `headerActions` slot on `Carousel` for the "View all" button.
- Note: Next.js appears in both Front-End and Back-End. That's fine per tab; there's no "All" tab, so it never shows twice in one view.

Estimated height: about 380px, down from about 1,400px.

---

## 4. Certifications → a "credential wallet" with issuer branding and certificate previews

**Today:** generic award-icon cards in a carousel ([CertificationsSection.tsx](src/components/modes/normal/CertificationsSection.tsx)). Every card looks the same because the icon is the same.

**Recommendation: yes, add visuals, in two layers:**

1. **Issuer logos (do this regardless).** HackerRank, Apollo GraphQL, Redis, LambdaTest, Microsoft, EF SET, Coursera/University of Alberta. They make each card recognizable at a glance and add credibility. Add optional `issuerLogo` to `Certification`, with assets in `/images/certifications/issuers/`. Using a logo only to identify the issuer is normal practice.
2. **Certificate images (optional, needs your files).** Add optional `image` (a webp screenshot of each certificate). The card shows a blurred or cropped thumbnail; clicking opens the full certificate in the `GalleryDialog`, with Prev/Next between certificates and a "Verify credential" button.

**Layout:**

- Cards styled as **physical credentials**: paper texture, the issuer logo as a seal, a subtle **holographic sheen** sweeping across on hover (CSS gradient animation; off with reduced motion), and a "verified ✓" stamp linking to `verifyUrl`.
- A **summary strip** above them: "8 credentials · 7 issuers · latest Nov 2026".
- **Sort by date, newest first.** Today the order is mixed. Parse the existing `date` strings, or add an ISO `issued` field alongside them.
- Optional small tag per card (Front-End, Back-End, Testing, Tools, Language, Product) using the same filter tabs as Skills, but only if it fits. With 8 items, sorting is enough.
- Keep the carousel (8 items fits it well), or use a 4×2 grid on desktop with no slider. **Recommended: a grid on desktop and a carousel on mobile**, which separates it visually from the other sections.

---

## 5. Books I Enjoyed → a bookshelf of covers, details in a gallery dialog

**Today:** 13 text-heavy cards in a carousel ([BooksSection.tsx](src/components/modes/normal/BooksSection.tsx)).

**Idea: yes, compact covers only, with full details in a dialog.**

```
 ┌───┐┌───┐┌───┐┌───┐┌───┐┌───┐┌───┐
 │   ││   ││   ││   ││   ││   ││   │   ← covers standing on a shelf,
 │   ││   ││   ││   ││   ││   ││   │     hover lifts one and shows a
 └───┘└───┘└───┘└───┘└───┘└───┘└───┘     title tooltip
 ═══════════════════════════════════   ← shelf (CSS gradient + shadow)
 ┌───┐┌───┐┌───┐┌───┐┌───┐┌───┐
 └───┘└───┘└───┘└───┘└───┘└───┘
 ═══════════════════════════════════
```

- **Shelf:** a wrapping grid of covers (about 7 per row in the 6xl container, 2 rows) on CSS "wooden" shelves. No carousel on desktop. On mobile, one horizontally scrolling shelf (reuse `Carousel` size `xs`).
- **Hover/focus:** the book lifts and tilts slightly (3D `rotateY`), its shadow grows, and the title shows. A small star badge shows the rating.
- **Click** opens the `GalleryDialog` full screen: large cover on the left; title, author, star rating and description on the right; **Prev/Next and arrow keys** to browse the whole shelf without closing.
- Optional new field `takeaway?: string` ("what I took from it"), which gives the full view something the compact view doesn't have.
- **SEO/A11y:** each cover is a `<button>` with the accessible name "Clean Architecture by Robert C. Martin, rated 4.9 of 5". Add a visually hidden caption with title and author under each cover so they stay in the HTML. (Descriptions are also in llms.txt; check whether `structured-data.ts` includes them.)
- Keep the existing `onError` fallback cover.

---

## Implementation order

Each step is one commit on `main`, previewed before moving on.

1. **Shared primitives:** the `trigger` prop on `CardDetailsDialog`, `GalleryDialog`, `SegmentedTabs`, and the `headerActions` slot on `Carousel`.
2. **Skills:** the biggest space saving, and it exercises tabs and the dialog.
3. **Books:** exercises `GalleryDialog`.
4. **At a Glance:** self-contained.
5. **Certifications:** issuer logos first; certificate images when the files are ready.
6. **Journey:** the largest piece. Extract `useNarration()`, then build the stage, path, avatar and bubble, then sync with the audio.
7. Run `pnpm generate-llms` if any data text changed, and check that the other modes (Dev/Hacker/AI) still render.

## Verification (per step)

- `pnpm dev` (port 8080) preview: desktop, 375px mobile, light and dark.
- Keyboard only: tab through, use arrow keys in tabs and galleries, Esc closes dialogs and focus returns to the trigger.
- Turn on reduced motion and confirm there are no animations.
- `pnpm lint` and `pnpm build` (static export into `out/`) pass, with no hydration warnings in the console.
- View source and confirm skill names, book titles and the journey story are present in the HTML.

## Decisions needed from you

1. **Journey avatar:** pixel-art character (recommended), photo, or illustrated avatar?
2. **Certificate images:** can you provide screenshots or PDFs of each certificate? If not, we ship issuer logos only.
3. **Skills tab style:** code-editor file tabs (recommended) or plain pill segments?
4. **Books:** do you want to write a one-line `takeaway` per book for the full view?
5. **At a Glance:** OK to show a live local-time clock and an availability line on the Role tile? If yes, what should the availability line say?

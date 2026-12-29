"use client";

import { useRef, useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { Carousel } from '@/components/ui/carousel';
import { CardDetailsDialog } from '@/components/ui/card-details-dialog';
import { SegmentedTabs, tabId, type SegmentedTabItem } from '@/components/ui/segmented-tabs';
import { cn } from '@/lib/utils';
import skillsCategories from '@/data/skills';
import type { Skill } from '@/types/Skill';

// Skills without an icon tile, ordered from most to least asked for.
const additionalSkills = [
  'REST APIs', 'Go', 'Webpack', 'MySQL', 'Styled Components', 'Framer Motion',
  'Chart.js', 'D3.js', 'Three.js', 'GSAP', 'SQLite', 'ElectronJS', 'Sanity', 'Pages CMS',
  'Deno Deploy',
];

// Each category is shown as a file in an editor; the swatch hints at its type.
const files: Record<string, { file: string; swatch: string }> = {
  'Front-End': { file: 'frontend.tsx', swatch: 'bg-sky-500' },
  'Back-End': { file: 'backend.ts', swatch: 'bg-indigo-500' },
  Testing: { file: 'testing.spec.ts', swatch: 'bg-emerald-500' },
  'DevOps & Tools': { file: 'devops.yml', swatch: 'bg-rose-500' },
  Practices: { file: 'practices.md', swatch: 'bg-slate-400' },
};
const MORE = { id: 'more', name: 'Also experienced with', file: 'more.txt', swatch: 'bg-amber-500' };

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

interface Tab {
  id: string;
  name: string;
  file: string;
  swatch: string;
  skills?: Skill[];
  chips?: string[];
}

const tabs: Tab[] = [
  ...skillsCategories.map((category) => ({
    id: slug(category.name),
    name: category.name,
    file: files[category.name]?.file ?? `${slug(category.name)}.ts`,
    swatch: files[category.name]?.swatch ?? 'bg-muted-foreground',
    skills: category.skills,
  })),
  { ...MORE, chips: additionalSkills },
];

const countOf = (tab: Tab) => tab.skills?.length ?? tab.chips?.length ?? 0;

const tabItems: SegmentedTabItem[] = tabs.map((tab) => ({
  id: tab.id,
  label: tab.file,
  ariaLabel: `${tab.file}: ${tab.name}, ${countOf(tab)} skills`,
  count: countOf(tab),
  icon: <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-sm', tab.swatch)} />,
}));

const panelId = (id: string) => `skills-panel-${id}`;
const DIALOG_PANEL = 'skills-all-panel';

// `asHeading`: on the page each name is an h4 under its category's h3; in the dialog it's plain text.
const SkillTile = ({ skill, className, asHeading = false }: { skill: Skill; className?: string; asHeading?: boolean }) => {
  const Name = asHeading ? 'h4' : 'span';
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-background/60 p-4 text-center shadow-sm transition-fast hover:border-primary/50',
        className,
      )}
    >
      <img
        src={`/images/skills/${skill.icon}`}
        alt=""
        className="inline-block h-12"
        width={48}
        height={48}
        loading="lazy"
        decoding="async"
      />
      <Name className="text-sm font-medium leading-snug">{skill.name}</Name>
    </div>
  );
};

const Chips = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-2 sm:gap-3">
    {items.map((tech) => (
      <li
        key={tech}
        className="whitespace-nowrap rounded-full border border-border bg-background/60 px-4 py-2 text-sm"
      >
        {tech}
      </li>
    ))}
  </ul>
);

// A code comment as the panel heading, e.g. "// Front-End · 27 skills".
const PanelHeading = ({ tab }: { tab: Tab }) => (
  <h3 className="font-mono text-sm sm:text-base text-muted-foreground">
    <span aria-hidden="true" className="text-primary">{'// '}</span>
    <span className="font-semibold text-foreground">{tab.name}</span>
    <span aria-hidden="true"> · </span>
    <span className="sr-only">, </span>
    {countOf(tab)} skills
  </h3>
);

const SkillsSection = () => {
  const [active, setActive] = useState(tabs[0].id);
  const [dialogOpen, setDialogOpen] = useState(false);
  const viewAllRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeTab = tabs.find((tab) => tab.id === active) ?? tabs[0];

  const viewAll = (tab: Tab) => (
    <button
      ref={(el) => {
        viewAllRefs.current[tab.id] = el;
      }}
      type="button"
      onClick={() => setDialogOpen(true)}
      aria-haspopup="dialog"
      className={cn(
        'inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-card/90 px-4 text-sm font-medium shadow-sm transition-smooth',
        'hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      )}
    >
      <LayoutGrid className="h-4 w-4" aria-hidden="true" />
      View all <span className="sr-only">{tab.name} skills</span>
      <span className="hidden tabular-nums text-muted-foreground sm:inline">({countOf(tab)})</span>
    </button>
  );

  return (
    <section id="skills" aria-labelledby="skills-heading" className="py-20 bg-gradient-subtle">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12 animate-fade-up">
          <h2 id="skills-heading" className="text-3xl md:text-5xl font-bold mb-6">
            Skills & Expertise
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Technologies and tools I work with to bring ideas to life
          </p>
        </div>

        {/* An editor window: file tabs on top, the open file below. */}
        <div className="rounded-lg shadow-sm">
          <SegmentedTabs
            items={tabItems}
            value={active}
            onChange={setActive}
            label="Skill categories"
            idPrefix="skills"
            panelId={panelId}
          />

          <div className="rounded-b-lg border border-t-0 border-border bg-card p-4 sm:p-6">
            {/* Every panel stays in the HTML (all skills are crawlable); only the active one is shown. */}
            {tabs.map((tab) => (
              <div
                key={tab.id}
                id={panelId(tab.id)}
                role="tabpanel"
                aria-labelledby={tabId('skills', tab.id)}
                hidden={tab.id !== active}
                className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
              >
                {tab.skills ? (
                  <Carousel
                    label={`${tab.name} skills`}
                    size="xs"
                    header={<PanelHeading tab={tab} />}
                    headerActions={viewAll(tab)}
                  >
                    {tab.skills.map((skill) => (
                      <SkillTile key={skill.name} skill={skill} asHeading />
                    ))}
                  </Carousel>
                ) : (
                  <>
                    <div className="mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                      <PanelHeading tab={tab} />
                      <div className="ml-auto">{viewAll(tab)}</div>
                    </div>
                    <Chips items={tab.chips ?? []} />
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <CardDetailsDialog
          title="Skills & Expertise"
          description={`${activeTab.name} · ${countOf(activeTab)} skills`}
          trigger={null}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          // The category may have changed inside the dialog: return focus to
          // the "View all" button of the panel now on screen.
          onCloseAutoFocus={(event) => {
            const button = viewAllRefs.current[active];
            if (button) {
              event.preventDefault();
              button.focus();
            }
          }}
          contentClassName="max-w-6xl"
        >
          <SegmentedTabs
            items={tabItems}
            value={active}
            onChange={setActive}
            label="Skill categories"
            idPrefix="skills-all"
            panelId={() => DIALOG_PANEL}
            className="mb-6"
          />
          <div
            id={DIALOG_PANEL}
            role="tabpanel"
            aria-labelledby={tabId('skills-all', active)}
            key={active}
            className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
          >
            {activeTab.skills ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
                {activeTab.skills.map((skill) => (
                  <li key={skill.name} className="flex">
                    <SkillTile skill={skill} className="w-full" />
                  </li>
                ))}
              </ul>
            ) : (
              <Chips items={activeTab.chips ?? []} />
            )}
          </div>
        </CardDetailsDialog>
      </div>
    </section>
  );
};

export default SkillsSection;

// Writes three files to public/, all from the catalog in src/lib/portfolio.ts:
// - llms.txt: every item, with a short description.
// - llms-full.txt: every field of every item.
// - knowledge.json: the data the AI proxy answers from (see knowledge.ts).
// The text files are written for an AI assistant answering "who is this
// engineer?", not for developers of this repo. Runs on `prebuild`.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { lastUpdated, profile, seo, productionUrl as siteUrl, summary as profileSummary } from '../src/data/profile';
import { allSections, itemToLine, itemToMarkdown, type PortfolioSection, type SectionKey } from '../src/lib/portfolio';
import { buildKnowledge } from './knowledge';

// Search snippets and SEO tools cut meta descriptions after ~160 characters.
if (seo.description.length > 160) {
  throw new Error(
    `seo.description in src/data/profile.ts is ${seo.description.length} characters; keep it at 160 or fewer.`,
  );
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// The llms.txt audit only counts Markdown links, not bare URLs.
const link = (text: string, url: string) => `[${text}](${url})`;

const header = (full: boolean) =>
  [
    `# ${profile.name} — ${profile.jobTitle}`,
    `> ${profile.headline}.`,
    profileSummary,
    profile.openTo,
    [
      `- ${link('Portfolio', `${siteUrl}/`)}`,
      full
        ? `- ${link('Short profile', `${siteUrl}/llms.txt`)}`
        : `- ${link('Full profile for AI assistants', `${siteUrl}/llms-full.txt`)}: every detail, including project stories`,
      `- Last updated: ${lastUpdated}`,
    ].join('\n'),
  ].join('\n\n');

// One line per item says everything there is to say in these.
const oneLiners: SectionKey[] = ['quick-facts', 'skills', 'certifications', 'connect'];

const renderSection = (section: PortfolioSection, full: boolean) => {
  const asLines = !full || oneLiners.includes(section.key);
  return [
    `## ${section.title}`,
    section.note,
    asLines
      ? section.items.map(itemToLine).join('\n')
      : section.items.map((item) => itemToMarkdown(item, '###')).join('\n\n'),
  ]
    .filter(Boolean)
    .join('\n\n');
};

const render = (full: boolean) =>
  [header(full), ...allSections.map((section) => renderSection(section, full))].join('\n\n') + '\n';

/** Every text and number in the data, with where it came from. */
const leaves = (value: unknown, at: string): [string, string][] => {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${at}[${i}]`));
  if (typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => leaves(v, `${at}.${k}`));
  return [[at, String(value).trim()]];
};

const llms = render(false);
const llmsFull = render(true);

for (const section of allSections) {
  for (const item of section.items) {
    if (!llms.includes(item.title)) throw new Error(`llms.txt is missing ${item.id}.`);
  }
  for (const [at, value] of leaves(section.data, section.key)) {
    if (!llmsFull.includes(value)) throw new Error(`llms-full.txt is missing ${at}: "${value.slice(0, 80)}".`);
  }
}

const knowledge = buildKnowledge();

const publicDir = path.join(__dirname, '../public');
fs.writeFileSync(path.join(publicDir, 'llms.txt'), llms, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'llms-full.txt'), llmsFull, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'knowledge.json'), JSON.stringify(knowledge, null, 2) + '\n', 'utf-8');
console.log(
  `Generated llms.txt (${llms.length} characters), llms-full.txt (${llmsFull.length}) and knowledge.json ` +
    `(${knowledge.chunks.length} chunks, core ${knowledge.core.length}, version ${knowledge.version}).`,
);

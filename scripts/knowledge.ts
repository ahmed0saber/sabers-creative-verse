// Builds the data the AI answers from (public/knowledge.json):
// - `core`: a compact profile that goes into every prompt. It names every
//   item, so "how many", "list all" and "does he know X" never depend on
//   search results.
// - `chunks`: the details, one self-contained passage each. The AI proxy
//   stores them in Pinecone and adds only the relevant ones to a prompt.
import { createHash } from 'crypto';

import { profile, summary } from '../src/data/profile';
import { allSections, sections, type PortfolioItem, type PortfolioSection, type SectionKey } from '../src/lib/portfolio';

export interface KnowledgeChunk {
  id: string;
  section: SectionKey;
  title: string;
  url?: string;
  text: string;
}

export interface Knowledge {
  version: string;
  core: string;
  chunks: KnowledgeChunk[];
}

// The core is sent with every question, so its size is a running cost.
const MAX_CORE_CHARS = 6000;
// The embedding model reads at most 507 tokens and ignores the rest.
const MAX_CHUNK_CHARS = 1200;

// The core already holds these in full, so chunks would only repeat it.
const coreOnly: SectionKey[] = ['quick-facts', 'skills', 'connect'];
// Items too small to be worth a chunk each.
const grouped: SectionKey[] = ['certifications'];

const buildCore = () => {
  const names = (key: SectionKey, withMeta = true) => {
    const { title, items } = sections[key];
    const entries = items.map((item) => (withMeta && item.meta ? `${item.title} (${item.meta})` : item.title));
    return `${title} (${items.length}): ${entries.join(' | ')}`;
  };
  const lines = (key: SectionKey) => sections[key].items.map((item) => `- ${item.title}: ${item.summary}`).join('\n');

  return [
    `${profile.name}, ${profile.jobTitle}`,
    `${summary} ${profile.openTo}`,
    // The other quick facts repeat the summary above or the skills below.
    sections['quick-facts'].items
      .filter((item) => ['Based in', 'Experience', 'Languages', 'Community'].includes(item.title))
      .map((item) => `- ${item.title}: ${item.summary}`)
      .join('\n'),
    `Contact:\n${sections.connect.items.map((i) => `- ${i.title}: ${i.url}${i.meta?.includes('followers') ? ` (${i.meta.split('; ')[1]})` : ''}`).join('\n')}`,
    `Skills, complete list:\n${lines('skills')}`,
    names('experience'),
    `Education (${sections.education.items.length}): ${sections.education.items.map((i) => `${i.title}, ${i.summary}, ${i.meta}`).join(' | ')}`,
    names('certifications'),
    names('projects', false),
    names('games', false),
    `Open Source (${sections['open-source'].items.length}): ${sections['open-source'].items.map((i) => `${i.title} (${i.meta?.split(';')[0]})`).join(' | ')}`,
    `${names('build-your-own-x', false)}. Popular tools rebuilt from scratch.`,
    `Books (${sections.books.items.length}): ${sections.books.items.map((i) => `${i.title} (${i.meta?.split(';')[0]})`).join(' | ')}. ${sections.books.note}`,
    `YouTube playlists (${sections.youtube.items.length}): ${sections.youtube.items.map((i) => i.title).join(' | ')}. ${sections.youtube.note}`,
    `Articles (${sections.articles.items.length}): ${sections.articles.items.map((i) => `${i.title} (${i.meta?.split(';')[0]})`).join(' | ')}`,
    `Journey: ${sections.journey.note}`,
  ].join('\n\n');
};

/** Splits text at paragraphs, then lines, then sentences, into pieces of at most `limit`. */
const split = (text: string, limit: number): string[] => {
  if (text.length <= limit) return [text];
  for (const [pattern, joiner] of [[/\n{2,}/, '\n\n'], [/\n/, '\n'], [/(?<=[.!?])\s+/, ' ']] as const) {
    const parts = text.split(pattern).filter((part) => part.trim());
    if (parts.length < 2) continue;
    const pieces: string[] = [];
    for (const part of parts.flatMap((p) => split(p, limit))) {
      const last = pieces.at(-1);
      if (last !== undefined && last.length + joiner.length + part.length <= limit) {
        pieces[pieces.length - 1] = last + joiner + part;
      } else {
        pieces.push(part);
      }
    }
    return pieces;
  }
  throw new Error(`Can't split a ${text.length}-character sentence: "${text.slice(0, 80)}..."`);
};

const chunkItem = (section: PortfolioSection, item: PortfolioItem): KnowledgeChunk[] => {
  const base = { section: section.key, title: item.title, ...(item.url && { url: item.url }) };
  const name = `${section.itemLabel}: ${item.title}`;

  const facts = [
    item.summary,
    item.body,
    item.url && !item.body.includes(item.url) ? `Link: ${item.url}` : '',
  ].filter(Boolean).join('\n\n');

  const make = (kind: string, header: string, text: string) => {
    // Room for the header and the "part 2 of 3" label.
    const parts = split(text, MAX_CHUNK_CHARS - header.length - 30);
    return parts.map((part, i) => ({
      ...base,
      id: `${item.id}#${kind}-${i + 1}`,
      text: `${header}${parts.length > 1 ? ` (part ${i + 1} of ${parts.length})` : ''}\n${part}`,
    }));
  };

  return [
    ...make('about', `${name}${item.meta ? ` (${item.meta})` : ''}`, facts),
    ...(item.story ? make('story', `${name}, story in Ahmed's own words`, item.story) : []),
  ];
};

const buildChunks = () =>
  allSections
    .filter((section) => !coreOnly.includes(section.key))
    .flatMap((section) => {
      if (!grouped.includes(section.key)) return section.items.flatMap((item) => chunkItem(section, item));
      const text = section.items.map((i) => `- ${i.title} (${i.meta}). ${i.summary}. ${i.url}`).join('\n');
      const header = `${section.title} with verification links`;
      return split(text, MAX_CHUNK_CHARS - header.length - 1).map((part, i) => ({
        id: `${section.key}/all#about-${i + 1}`,
        section: section.key,
        title: section.title,
        text: `${header}\n${part}`,
      }));
    });

export const buildKnowledge = (): Knowledge => {
  const core = buildCore();
  if (core.length > MAX_CORE_CHARS) {
    throw new Error(`The core profile is ${core.length} characters; keep it at ${MAX_CORE_CHARS} or fewer.`);
  }

  const chunks: KnowledgeChunk[] = buildChunks();
  const ids = new Set<string>();
  for (const chunk of chunks) {
    if (chunk.text.length > MAX_CHUNK_CHARS) throw new Error(`Chunk ${chunk.id} is ${chunk.text.length} characters.`);
    if (ids.has(chunk.id)) throw new Error(`Duplicate chunk id ${chunk.id}.`);
    ids.add(chunk.id);
  }

  const version = createHash('sha256').update(JSON.stringify({ core, chunks })).digest('hex').slice(0, 12);
  return { version, core, chunks };
};

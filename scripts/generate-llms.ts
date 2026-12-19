// Writes public/llms.txt (short profile) and public/llms-full.txt (everything).
// Both are written for an AI assistant answering "who is this engineer?",
// not for developers of this repo. Runs on `prebuild`.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { faqs, lastUpdated, profile, quickFacts, seo, productionUrl as siteUrl, summary as profileSummary } from '../src/data/profile';
import skillsCategories from '../src/data/skills';
import experience from '../src/data/experience';
import education from '../src/data/education';
import certifications from '../src/data/certifications';
import projects from '../src/data/projects';
import openSourceProjects from '../src/data/opensource-projects';
import articles from '../src/data/articles';
import youtubeContent from '../src/data/youtube-content';
import journey from '../src/data/journey';
import socialPlatforms from '../src/data/social-platforms';
import { Skill } from '../src/types/Skill';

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

const summary = () => {
  let md = `# ${profile.name} — ${profile.jobTitle}\n\n`;
  md += `> ${profile.headline}.\n\n`;
  md += `${profileSummary}\n\n`;
  md += `${profile.openTo}\n\n`;
  md += `- ${link('Portfolio', `${siteUrl}/`)}\n`;
  md += `- ${link('Full profile for AI assistants', `${siteUrl}/llms-full.txt`)}\n`;
  md += `- Last updated: ${lastUpdated}\n\n`;

  md += `## Quick Facts\n`;
  quickFacts.forEach((fact) => {
    md += `- **${fact.label}**: ${fact.value}\n`;
  });
  md += '\n';
  return md;
};

const skills = () => {
  let md = `## Skills\n`;
  skillsCategories.forEach((category) => {
    md += `- **${category.name}**: ${category.skills.map((s: Skill) => s.name).join(', ')}\n`;
  });
  return md + '\n';
};

const experienceSection = (full: boolean) => {
  let md = `## Experience\n`;
  experience.forEach((job) => {
    md += `### ${job.title} at ${job.company}\n`;
    md += `- **Period**: ${job.period.join(' & ')}\n`;
    md += `- **Type**: ${job.type} · ${job.location}\n`;
    md += `- **Summary**: ${job.description}\n`;
    if (full) {
      md += `- **Responsibilities**:\n`;
      job.responsibilities.forEach((r) => (md += `  - ${r}\n`));
      md += `- **Technologies**: ${job.technologies.join(', ')}\n`;
    }
    md += '\n';
  });
  return md;
};

const educationSection = (full: boolean) => {
  let md = `## Education\n`;
  education.forEach((edu) => {
    md += `- **${edu.degree} in ${edu.field}**, ${edu.institution} (${edu.period})\n`;
    if (full) edu.achievements.forEach((a) => (md += `  - ${a}\n`));
  });
  return md + '\n';
};

const certificationsSection = () => {
  let md = `## Certifications\n`;
  certifications.forEach((cert) => {
    md += `- ${link(cert.title, cert.verifyUrl)}, ${cert.organization} (${cert.date})\n`;
  });
  return md + '\n';
};

const projectsSection = (full: boolean) => {
  let md = `## Projects\n`;
  projects.forEach((project) => {
    md += `### ${project.title}\n`;
    // Full file: the long description; short file: the one-line summary.
    md += `${full && project.details ? project.details.trim() : project.description}\n`;
    md += `- Tech: ${project.tags.join(', ')}\n`;
    const url = project.demoUrl || project.githubUrl;
    md += `- Link: ${link(url.replace(/^https?:\/\//, ''), url)}\n`;
    if (full && project.story) md += `\n${project.story.trim()}\n`;
    md += '\n';
  });
  return md;
};

const openSourceSection = (full: boolean) => {
  let md = `## Open Source\n`;
  openSourceProjects.forEach((p) => {
    md += `- ${link(p.title, p.githubUrl)} (${p.role})${full ? `: ${p.description}` : ''}\n`;
  });
  return md + '\n';
};

const faqSection = () => {
  let md = `## FAQ\n`;
  faqs.forEach((faq) => {
    md += `### ${faq.question}\n${faq.answer}\n\n`;
  });
  return md;
};

const contentSection = () => {
  let md = `## Writing & Teaching\n`;
  md += `### YouTube (${youtubeContent.channelStats.handle}, ${youtubeContent.channelStats.subscribers} subscribers, ${youtubeContent.channelStats.videosCount} videos)\n`;
  youtubeContent.videos.forEach((v) => {
    md += `- ${link(v.title, v.url)}: ${v.description}\n`;
  });
  md += `\n### Articles\n`;
  articles.forEach((a) => {
    md += `- ${link(a.title, a.url)} (${a.platform}, ${a.publishedAt}): ${a.description}\n`;
  });
  return md + '\n';
};

const journeySection = () => {
  let md = `## Journey\n`;
  md += `${journey.headline}\n\n${journey.story.trim()}\n\n`;
  journey.milestones.forEach((m) => (md += `- **${m.year} — ${m.title}**: ${m.description}\n`));
  md += '\n';
  return md;
};

const links = () => {
  let md = `## Links & Contact\n`;
  socialPlatforms.forEach((platform) => {
    md += `- ${link(platform.name, platform.url)}\n`;
  });
  md += `- ${link('Portfolio', `${siteUrl}/`)}\n`;
  return md;
};

const llms = [
  summary(),
  skills(),
  experienceSection(false),
  projectsSection(false),
  educationSection(false),
  certificationsSection(),
  openSourceSection(false),
  faqSection(),
  links(),
].join('');

const llmsFull = [
  summary(),
  skills(),
  experienceSection(true),
  projectsSection(true),
  educationSection(true),
  certificationsSection(),
  openSourceSection(true),
  contentSection(),
  journeySection(),
  faqSection(),
  links(),
].join('');

const publicDir = path.join(__dirname, '../public');
fs.writeFileSync(path.join(publicDir, 'llms.txt'), llms, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'llms-full.txt'), llmsFull, 'utf-8');
console.log(`Generated llms.txt and llms-full.txt in ${publicDir}`);

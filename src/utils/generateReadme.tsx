import developerDetails from "@/data/developer-details";
import { allSections, itemToLine, itemToMarkdown } from "@/lib/portfolio";

// Dev mode's main README: every section, one line per item. The journey is a
// story rather than a list, so it's shown in full.
const generateReadmeContent = () =>
  [
    `# ${developerDetails.name} - ${developerDetails.title}`,
    `## About Me\n${developerDetails.description}`,
    ...allSections.map((section) =>
      [
        `## ${section.title}`,
        section.note,
        section.key === "journey"
          ? section.items.map((item) => itemToMarkdown(item, "###")).join("\n\n")
          : section.items.map(itemToLine).join("\n"),
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
  ].join("\n\n");

export default generateReadmeContent;

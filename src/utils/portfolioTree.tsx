import type React from "react";
import { File, FileText, Image as ImageIcon } from "lucide-react";
import games from "@/data/games";
import projects from "@/data/projects";
import {
  allSections,
  itemToMarkdown,
  sections,
  slugify,
  type PortfolioSection,
} from "@/lib/portfolio";

export interface FileNode {
  name: string;
  type: "file" | "folder";
  content?: string;
  children?: FileNode[];
  icon?: React.ReactNode;
  /** Image files: path under /public. */
  url?: string;
}

/** A folder per item, each with a README and its screenshots. */
const itemFolders = (
  section: PortfolioSection,
  imagesOf: (index: number) => string[],
): FileNode => ({
  name: section.key,
  type: "folder",
  children: section.items.map((item, index) => ({
    name: slugify(item.title),
    type: "folder",
    children: [
      {
        name: "README.md",
        type: "file",
        icon: <FileText className="h-4 w-4" />,
        content: itemToMarkdown(item),
      },
      {
        name: "images",
        type: "folder",
        children: imagesOf(index).map((url, i) => ({
          name: `screenshot${i + 1}.${url.split(".").pop()}`,
          type: "file",
          icon: <ImageIcon className="h-4 w-4" />,
          url,
        })),
      },
    ],
  })),
});

/** The project and game folders, then one JSON file per section. */
export const portfolioTree = (): FileNode[] => [
  // Catalog items are in the same order as the data they come from.
  itemFolders(sections.projects, (i) =>
    projects[i].images.map((image) => `/images/projects/${image}`),
  ),
  itemFolders(sections.games, (i) => [`/images/games/${games[i].image}`]),
  ...allSections.map(
    (section): FileNode => ({
      name: `${section.key}.json`,
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(section.data, null, 2),
    }),
  ),
];

"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Folder,
  FolderOpen,
  File,
  FileText,
  ChevronRight,
  ChevronDown,
  PanelLeft,
  X,
} from "lucide-react";
import skillsCategories from "@/data/skills";
import articles from "@/data/articles";
import socialPlatforms from "@/data/social-platforms";
import youtubeContent from "@/data/youtube-content";
import projects from "@/data/projects";
import openSourceProjects from "@/data/opensource-projects";
import experience from "@/data/experience";
import journey from "@/data/journey";
import education from "@/data/education";
import certifications from "@/data/certifications";
import convertProjectsToTree from "@/utils/convertProjectToTree";
import generateReadmeContent from "@/utils/generateReadme";

interface FileNode {
  name: string;
  type: "file" | "folder";
  content?: string;
  children?: FileNode[];
  icon?: React.ReactNode;
  url?: string; // For images or other file types that may have a URL
}

const DevMode = () => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["root", "projects"]),
  );
  const [selectedFile, setSelectedFile] = useState<string>("README.md");
  // Mobile only: the explorer is a slide-over drawer instead of a column.
  const [explorerOpen, setExplorerOpen] = useState(false);

  useEffect(() => {
    if (!explorerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExplorerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [explorerOpen]);

  const fileStructure: FileNode[] = [
    {
      name: "README.md",
      type: "file",
      icon: <FileText className="h-4 w-4" />,
      content: generateReadmeContent(),
    },
    {
      name: "skills.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(skillsCategories, null, 2),
    },
    convertProjectsToTree(projects),
    {
      name: "experience.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(experience, null, 2),
    },
    {
      name: "education.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(education, null, 2),
    },
    {
      name: "certifications.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(certifications, null, 2),
    },
    {
      name: "journey.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(journey, null, 2),
    },
    {
      name: "projects.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(projects, null, 2),
    },
    {
      name: "open-source.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(openSourceProjects, null, 2),
    },
    {
      name: "youtube.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(youtubeContent, null, 2),
    },
    {
      name: "articles.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(articles, null, 2),
    },
    {
      name: "connect.json",
      type: "file",
      icon: <File className="h-4 w-4" />,
      content: JSON.stringify(
        socialPlatforms.map((item) => ({
          name: item.name,
          url: item.url,
          description: item.description,
          followers: item.followers,
          handle: item.handle,
        })),
        null,
        2,
      ),
    },
  ];

  // Theme-aware color tokens
  // Dark classes first, `light:` overrides apply under <html class="light">.
  // Kept in CSS (not chosen in JS) so pre-rendered pages show the right theme.
  const colors = {
    bg: "bg-[#1e1e1e] light:bg-background",
    text: "text-gray-300 light:text-[#1D2770]",
    sidebar: "bg-[#252526] light:bg-[#F4F4FF]",
    sidebarBorder: "border-[#3e3e42] light:border-[#D2D8FE]",
    sidebarTitle: "text-gray-200 light:text-[#1D2770]",
    sidebarLabel: "text-gray-400 light:text-[#2837AA]",
    hoverBg: "hover:bg-muted/50 light:hover:bg-[#ECEEFF]",
    selectedBg: "bg-primary/20 text-primary light:bg-[#CDD2FF]/20 light:text-[#1D2770]",
    tabBar: "bg-[#2d2d30] light:bg-[#ECEEFF]",
    tabActive: "bg-[#1e1e1e] light:bg-background",
    tabBorder: "border-[#3e3e42] light:border-[#D2D8FE]",
    editorBg: "bg-[#1e1e1e] light:bg-background",
    editorText: "text-gray-300 light:text-[#2837AA]",
    focusBorder: "focus-within:border-gray-300 light:focus-within:border-[#1D2770]",
    statusBar: "bg-[#007acc] light:bg-[#1D2770]",
    folderColor: "text-blue-400 light:text-[#2837AA]",
  };

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const renderFileTree = (nodes: FileNode[], path = "") => {
    return nodes.map((node) => {
      const currentPath = path ? `${path}/${node.name}` : node.name;
      const isExpanded = expandedFolders.has(currentPath);

      return (
        <div key={currentPath} className="select-none">
          <div
            className={`flex items-center py-2 md:py-1 px-2 ${colors.hoverBg} cursor-pointer transition-smooth ${
              selectedFile === currentPath ? colors.selectedBg : ""
            }`}
            onClick={() => {
              if (node.type === "folder") {
                toggleFolder(currentPath);
              } else {
                setSelectedFile(currentPath);
                setExplorerOpen(false);
              }
            }}
          >
            <button className="flex items-center space-x-2 flex-1 min-w-0 text-left">
              {node.type === "folder" && (
                <span className="transition-smooth">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </span>
              )}

              <span>
                {node.type === "folder" ? (
                  isExpanded ? (
                    <FolderOpen className={`h-4 w-4 ${colors.folderColor}`} />
                  ) : (
                    <Folder className={`h-4 w-4 ${colors.folderColor}`} />
                  )
                ) : (
                  node.icon || <File className="h-4 w-4" />
                )}
              </span>

              <span className="text-sm truncate">{node.name}</span>
            </button>
          </div>

          {node.type === "folder" && isExpanded && node.children && (
            <div className="ml-4 md:ml-6 border-l border-border">
              {renderFileTree(node.children, currentPath)}
            </div>
          )}
        </div>
      );
    });
  };

  const getFileContent = (filePath: string): string | React.JSX.Element => {
    const findFileByPath = (
      nodes: FileNode[],
      pathParts: string[],
    ): FileNode | null => {
      if (!pathParts.length) return null;

      const [currentPart, ...restParts] = pathParts;

      for (const node of nodes) {
        if (node.name === currentPart) {
          if (restParts.length === 0) {
            // This is the target file or folder
            return node.type === "file" ? node : null;
          }

          // Continue traversing inside this folder
          if (node.type === "folder" && node.children) {
            return findFileByPath(node.children, restParts);
          }
        }
      }

      return null;
    };

    const pathParts = filePath.split("/").filter(Boolean); // remove empty parts
    const file = findFileByPath(fileStructure, pathParts);

    if (file?.content) {
      return file?.content;
    }

    if (file?.url) {
      return (
        <img
          src={`/images/projects/${file.url}`}
          alt={file.name}
          loading="lazy"
          decoding="async"
          className="block w-full max-w-full h-auto"
        />
      );
    }

    return "File content not available";
  };

  const fileContent = getFileContent(selectedFile);
  // Images come back as an <img> element; text files as a string.
  const isImageFile = typeof fileContent !== "string";

  return (
    <div className={`h-svh pt-[122px] ${colors.bg} ${colors.text} font-mono overflow-hidden`}>
      <div className="relative flex h-full">
        {/* Mobile backdrop behind the explorer drawer */}
        {explorerOpen && (
          <div
            className="md:hidden absolute inset-0 z-20 bg-black/50"
            onClick={() => setExplorerOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* File Explorer Sidebar: drawer on mobile, column on desktop */}
        <div
          id="dev-explorer"
          className={`${colors.sidebar} border-r ${colors.sidebarBorder} flex flex-col
            absolute inset-y-0 left-0 z-30 w-[85%] max-w-xs shadow-xl transition-transform duration-200
            ${explorerOpen ? "translate-x-0" : "-translate-x-full invisible md:visible"}
            md:static md:z-auto md:w-80 md:max-w-none md:shadow-none md:translate-x-0 md:transition-none`}
        >
          <div className={`p-4 border-b ${colors.sidebarBorder} flex items-center justify-between`}>
            <h2 className={`text-sm font-semibold ${colors.sidebarTitle} uppercase tracking-wide`}>
              Explorer
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden h-8 w-8 p-0"
              onClick={() => setExplorerOpen(false)}
              aria-label="Close explorer"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-2">
            <div className={`text-xs ${colors.sidebarLabel} mb-2 px-2`}>
              AHMED SABER PORTFOLIO
            </div>
            {renderFileTree(fileStructure, "")}
          </ScrollArea>
        </div>

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs */}
          <div className={`${colors.tabBar} border-b ${colors.tabBorder} flex items-stretch`}>
            <button
              type="button"
              className={`md:hidden flex items-center justify-center px-3 border-r ${colors.tabBorder} ${colors.hoverBg}`}
              onClick={() => setExplorerOpen(true)}
              aria-label="Open file explorer"
              aria-controls="dev-explorer"
              aria-expanded={explorerOpen}
            >
              <PanelLeft className="h-4 w-4" />
            </button>
            <div className={`flex items-center min-w-0 px-3 md:px-4 py-2 ${colors.tabActive} border-r ${colors.tabBorder} text-sm whitespace-nowrap`}>
              <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate" title={selectedFile}>
                {selectedFile.split("/").pop()}
              </span>
              {selectedFile !== "README.md" && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-2 h-5 w-5 p-0 hover:bg-red-500/20 flex-shrink-0"
                  onClick={() => setSelectedFile("README.md")}
                  aria-label={`Close ${selectedFile}`}
                >
                  &times;
                </Button>
              )}
            </div>
          </div>

          {/* Breadcrumb path (mobile), since the tab only shows the file name */}
          {selectedFile.includes("/") && (
            <div className={`md:hidden px-3 py-1 text-xs truncate border-b ${colors.tabBorder} ${colors.sidebarLabel}`}>
              {selectedFile.split("/").join(" › ")}
            </div>
          )}

          {/* File Content */}
          <div className={`flex-1 ${colors.editorBg} overflow-hidden`}>
            <ScrollArea
              // Radix wraps content in a `display: table` div, which blocks
              // wrapping and lets images grow past the viewer. Make it a block
              // on mobile (so long lines wrap) and always for images (so they
              // fit the viewer width).
              className={`h-full border ${colors.focusBorder} ${
                isImageFile
                  ? "[&_[data-radix-scroll-area-viewport]>div]:!block"
                  : "max-md:[&_[data-radix-scroll-area-viewport]>div]:!block"
              }`}
              tabIndexable={true}
            >
              {isImageFile ? (
                <div className="p-3 md:p-6">{fileContent}</div>
              ) : (
                // Wrap long lines on mobile; keep VS Code-style no-wrap on desktop
                <div className="p-3 md:p-6 md:min-w-max">
                  <pre className={`text-xs md:text-sm leading-relaxed ${colors.editorText} whitespace-pre-wrap break-words md:whitespace-pre`}>
                    {fileContent}
                  </pre>
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Status Bar */}
          <div className={`${colors.statusBar} text-white px-2 md:px-4 py-1 text-xs flex items-center justify-between gap-2`}>
            <div className="flex items-center min-w-0 space-x-2 md:space-x-4">
              <span className="truncate">Ahmed Saber Portfolio</span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline">Dev Mode</span>
            </div>
            <div className="flex items-center flex-shrink-0 space-x-2 md:space-x-4">
              <span>UTF-8</span>
              <span className="hidden md:inline">Markdown</span>
              <span className="hidden sm:inline">Ln 1, Col 1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevMode;

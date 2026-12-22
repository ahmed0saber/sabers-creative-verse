"use client";

import developerDetails from "@/data/developer-details";
import journey from "@/data/journey";
import {
  allSections,
  itemToMarkdown,
  sections,
  slugify,
  type PortfolioSection,
  type SectionKey,
} from "@/lib/portfolio";
import { useState, useRef, useEffect } from "react";

// Sections with an `ls` command, and what `help` says about each.
const listed: [SectionKey, string][] = [
  ["skills", "List technical skills"],
  ["experience", "List work experience"],
  ["education", "List educational background"],
  ["certifications", "List certifications"],
  ["projects", "List projects"],
  ["games", "List games"],
  ["open-source", "List open source contributions"],
  ["build-your-own-x", "List tools rebuilt from scratch"],
  ["books", "List recommended books"],
  ["youtube", "List YouTube playlists"],
  ["articles", "List published articles"],
];

const helpLine = (command: string, description: string) =>
  `  ${command.padEnd(21)}- ${description}`;

/** A section as a tree: one branch per item, its details indented below. */
const listSection = (section: PortfolioSection) => [
  `${section.title}:`,
  ...(section.note ? [section.note] : []),
  "",
  ...section.items.flatMap((item, i) => {
    const last = i === section.items.length - 1;
    const indent = last ? "    " : "│   ";
    return [
      `${last ? "└──" : "├──"} ${item.title}`,
      ...[item.meta, item.summary, item.url]
        .filter(Boolean)
        .map((line) => `${indent}${line}`),
    ];
  }),
  "",
];

const catItems = allSections
  .filter((section) => section.key !== "quick-facts")
  .flatMap((section) => section.items);

/** Prints any item by title, id ("books/clean-code") or part of its title. */
const cat = (name: string) => {
  const section = allSections.find((s) => s.key === name.replace(/\/$/, ""));
  if (section) {
    const command = listed.some(([key]) => key === section.key)
      ? `ls ${section.key}`
      : "help";
    return [`cat: ${name}: Is a directory. Try "${command}"`, ""];
  }

  const slug = slugify(name);
  const exact = catItems.filter(
    (item) => item.id === name || slugify(item.title) === slug,
  );
  const matches = exact.length
    ? exact
    : catItems.filter((item) => slug && slugify(item.title).includes(slug));

  if (matches.length === 1) return [itemToMarkdown(matches[0]), ""];
  if (matches.length > 1) {
    return [
      `cat: ${name}: matches ${matches.length} files:`,
      ...matches.map((item) => `  cat ${item.id}`),
      "",
    ];
  }
  return [`cat: ${name}: No such file or directory`, ""];
};

const HackerMode = () => {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [output, setOutput] = useState<string[]>([
    "Welcome to Ahmed Saber Portfolio Terminal v1.0.0",
    'Type "help" to see available commands',
    "Use tab to autocomplete commands, or press up/down arrows to navigate command history",
    "Tab focus navigation works when command is empty",
    "",
  ]);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Record<string, () => string[]> = {
    help: () => [
      "Available commands:",
      helpLine("whoami", "About Ahmed Saber"),
      helpLine("facts", "Quick facts"),
      ...listed.map(([key, description]) => helpLine(`ls ${key}`, description)),
      helpLine("cat <name>", "View any item in detail, e.g. cat dev duel"),
      helpLine("journey", "View programming journey"),
      helpLine("faq", "Frequently asked questions"),
      helpLine("contact", "Get contact information"),
      helpLine("clear", "Clear terminal"),
      helpLine("history", "Show command history"),
      helpLine("pwd", "Show current directory"),
      helpLine("date", "Show current date"),
      helpLine("uname", "System information"),
      "",
    ],
    whoami: () => [
      developerDetails.name,
      "============",
      developerDetails.title,
      developerDetails.description,
      "",
    ],
    facts: () => listSection(sections["quick-facts"]),
    faq: () => listSection(sections.faq),
    ...Object.fromEntries(
      listed.map(([key]) => [
        `ls ${key}`,
        () => [
          ...listSection(sections[key]),
          ...(sections[key].items.some((item) => item.body)
            ? ['Use "cat <name>" for details', ""]
            : []),
        ],
      ]),
    ),
    journey: () => [
      journey.headline,
      "",
      ...journey.story.split("\n\n").map((p) => p),
      "",
      "Timeline:",
      ...journey.milestones.map(
        (m, i) =>
          `${i === journey.milestones.length - 1 ? "└──" : "├──"} [${m.year}] ${m.title}: ${m.description}`,
      ),
      "",
      "References:",
      ...journey.references.map(
        (r, i) =>
          `${i === journey.references.length - 1 ? "└──" : "├──"} ${r.label}: ${r.url}`,
      ),
      "",
    ],
    contact: () => listSection(sections.connect),
    clear: () => {
      setOutput([]);
      return [];
    },
    history: () => [
      "Command History:",
      ...(history.length > 0
        ? history.map((cmd, i) => `  ${i + 1}. ${cmd}`)
        : ["  No commands executed yet."]),
      "",
    ],
    pwd: () => ["/home/ahmed/portfolio", ""],
    date: () => [new Date().toString(), ""],
    uname: () => ["Ahmed Saber Portfolio Terminal v1.0.0 (Linux x86_64)", ""],
  };

  const executeCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim().toLowerCase();

    // Handle cat command
    if (trimmedCmd.startsWith("cat ")) {
      const result = cat(trimmedCmd.substring(4).trim());
      setOutput((prev) => [...prev, `$ ${cmd}`, ...result]);
    } else if (Object.hasOwn(commands, trimmedCmd)) {
      const result = commands[trimmedCmd]();
      setOutput((prev) => [...prev, `$ ${cmd}`, ...result]);
    } else if (trimmedCmd === "") {
      setOutput((prev) => [...prev, "$"]);
    } else {
      setOutput((prev) => [
        ...prev,
        `$ ${cmd}`,
        `Command not found: ${cmd}`,
        'Type "help" for available commands',
        "",
      ]);
    }

    if (cmd.trim()) {
      setHistory((prev) => [...prev, cmd.trim()]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(input);
    setInput("");
    setHistoryIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab" && input.trim()) {
      e.preventDefault();
      const lowerCaseInput = input.trim().toLowerCase();
      // After "cat ", complete item ids; matching any part of the id lets
      // "cat duel" find "games/dev-duel".
      const matchingCommands = lowerCaseInput.startsWith("cat ")
        ? catItems
            .filter((item) => item.id.includes(slugify(lowerCaseInput.slice(4))) || item.id.startsWith(lowerCaseInput.slice(4)))
            .map((item) => `cat ${item.id}`)
        : Object.keys(commands).filter((cmd) => cmd.startsWith(lowerCaseInput));
      if (matchingCommands.length === 1) {
        setInput(matchingCommands[0]);
      } else if (matchingCommands.length > 1) {
        setOutput((prev) => [
          ...prev,
          `Available commands: ${matchingCommands.join(", ")}`,
          "",
        ]);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput("");
      }
    }
  };

  useEffect(() => {
    const terminal = document.getElementById("terminal-output");
    if (terminal) {
      terminal.scrollTop = terminal.scrollHeight;
    }
  }, [output]);

  // Theme-aware color tokens
  // Dark classes first, `light:` overrides apply under <html class="light">.
  // Kept in CSS (not chosen in JS) so pre-rendered pages show the right theme.
  const colors = {
    bg: "bg-black light:bg-background",
    text: "text-green-400 light:text-[#2837AA]",
    prompt: "text-green-400 light:text-[#1D2770]",
    inputText: "text-green-400 light:text-[#1D2770]",
    placeholder: "placeholder-green-700 light:placeholder-[#D2D8FE]",
  };

  return (
    <div className={`h-svh pt-[122px] ${colors.bg} ${colors.text} font-mono overflow-hidden`}>
      <div className="h-full flex flex-col p-4">
        {/* Terminal Output */}
        <div
          id="terminal-output"
          className="flex-1 overflow-y-auto mb-4 leading-relaxed"
        >
          {output.map((line, index) => (
            <div key={index} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
              {line}
            </div>
          ))}
        </div>

        {/* Input Line */}
        <form onSubmit={handleSubmit} className="flex items-center">
          <span className={`${colors.prompt} mr-2`}>$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`flex-1 bg-transparent ${colors.inputText} outline-none font-mono ${colors.placeholder}`}
            placeholder="Type a command..."
            autoFocus
          />
        </form>
      </div>
    </div>
  );
};

export default HackerMode;

import { memo, type ReactNode } from "react";

// The small part of Markdown the AI answers use: paragraphs, bullet and
// numbered lists, bold, inline code and links. Everything becomes React
// elements, so HTML in an answer is shown as text and never runs.

const LIST_ITEM = /^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/;
const ANGLE_LINK = /<((?:https?:\/\/|mailto:)[^\s<>]+)>/g;
const HEADING = /^#{1,6}\s+(.*)$/;

// Bold may be unclosed at the end, because answers are rendered while they
// are still streaming in.
const INLINE =
  /\*\*(.*?)(?:\*\*|\*?$)|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)|(https?:\/\/[^\s<>()]*[^\s<>().,;:!?'"*])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

type Block =
  | { type: "paragraph"; lines: string[] }
  | { type: "list"; nested: boolean; start?: number; items: string[] };

const parseBlocks = (text: string): Block[] => {
  const blocks: Block[] = [];
  let afterBlank = true;

  for (const line of text.replace(ANGLE_LINK, "$1").split("\n")) {
    if (!line.trim()) {
      afterBlank = true;
      continue;
    }

    const last = blocks.at(-1);
    const item = LIST_ITEM.exec(line);
    if (item) {
      const start = item[1] ? Number(item[1]) : undefined;
      // A nested list is its own block, shown indented; the numbering of the
      // list around it carries on through `start`.
      const nested = /^\s{2,}/.test(line);
      // Blank lines between items don't end a list.
      if (
        last?.type === "list" &&
        last.nested === nested &&
        (last.start === undefined) === (start === undefined)
      ) {
        last.items.push(item[2]);
      } else {
        blocks.push({ type: "list", nested, start, items: [item[2]] });
      }
    } else if (last?.type === "list" && !afterBlank && /^\s/.test(line)) {
      last.items[last.items.length - 1] += ` ${line.trim()}`;
    } else {
      const content = line.trim().replace(HEADING, "**$1**");
      if (last?.type === "paragraph" && !afterBlank) last.lines.push(content);
      else blocks.push({ type: "paragraph", lines: [content] });
    }
    afterBlank = false;
  }
  return blocks;
};

const renderLink = (key: number, href: string, label: ReactNode) => (
  <a
    key={key}
    href={href}
    className="underline underline-offset-2 [overflow-wrap:anywhere] hover:no-underline"
    {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
  >
    {label}
  </a>
);

const renderInline = (text: string): ReactNode[] => {
  const nodes: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, bold, code, label, href, url, email] = match;
    const key = match.index;
    if (key > end) nodes.push(text.slice(end, key));
    end = key + whole.length;

    if (code) {
      nodes.push(
        <code key={key} className="rounded bg-background px-1 py-0.5 text-[0.9em]">
          {code}
        </code>,
      );
    } else if (href) nodes.push(renderLink(key, href, label));
    else if (url) nodes.push(renderLink(key, url, url));
    else if (email) nodes.push(renderLink(key, `mailto:${email}`, email));
    else if (bold) nodes.push(<strong key={key}>{renderInline(bold)}</strong>);
  }
  if (end < text.length) nodes.push(text.slice(end));
  return nodes;
};

interface MarkdownProps {
  text: string;
  className?: string;
}

/** `dir="auto"` puts bullets on the right side for Arabic answers. */
const Markdown = memo(({ text, className = "" }: MarkdownProps) => (
  <div dir="auto" className={`space-y-2 break-words ${className}`}>
    {parseBlocks(text).map((block, index) => {
      if (block.type === "paragraph") {
        return (
          <p key={index} className="whitespace-pre-wrap">
            {renderInline(block.lines.join("\n"))}
          </p>
        );
      }
      const items = block.items.map((item, itemIndex) => (
        <li key={itemIndex}>{renderInline(item)}</li>
      ));
      const indent = block.nested ? "ps-10" : "ps-5";
      return block.start === undefined ? (
        <ul key={index} className={`list-disc space-y-1 ${indent}`}>
          {items}
        </ul>
      ) : (
        <ol key={index} start={block.start} className={`list-decimal space-y-1 ${indent}`}>
          {items}
        </ol>
      );
    })}
  </div>
));
Markdown.displayName = "Markdown";

export default Markdown;

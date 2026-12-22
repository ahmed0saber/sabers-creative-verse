import { sections, type SectionKey } from "@/lib/portfolio";

export interface QuickQuestion {
  label: string;
  question: string;
  /** Markdown, built from local data without calling the model. */
  getAnswer: () => string;
}

const answer = (intro: string, keys: SectionKey[], withSummary: boolean, outro: string) => {
  const lists = keys.map((key) => {
    const section = sections[key];
    const items = section.items.map(
      (item) =>
        `- **${item.title}**${item.meta ? ` (${item.meta})` : ""}${withSummary ? `: ${item.summary}` : ""}`,
    );
    return `${keys.length > 1 ? `**${section.title}**\n` : ""}${items.join("\n")}`;
  });
  return [intro, ...lists, outro].join("\n\n");
};

export const quickQuestions: QuickQuestion[] = [
  {
    label: "Skills",
    question: "What are Ahmed's skills?",
    getAnswer: () =>
      answer("Here is an overview of Ahmed's skills:", ["skills"], true, "I hope this gives you a good idea of his technical expertise!"),
  },
  {
    label: "Projects",
    question: "Can you list his projects?",
    getAnswer: () =>
      answer("Here are Ahmed's main projects:", ["projects"], true, "Ask me about any of them for more details."),
  },
  {
    label: "Experience",
    question: "Tell me about his work experience.",
    getAnswer: () =>
      answer("Here is Ahmed's professional experience:", ["experience"], false, "Feel free to ask for more details on any specific role."),
  },
  {
    label: "Education",
    question: "What is his educational background?",
    getAnswer: () =>
      answer("Here is Ahmed's educational background:", ["education"], true, "He is constantly learning and taking new specializations as well."),
  },
  {
    label: "Certifications",
    question: "Which certifications does he have?",
    getAnswer: () =>
      answer("Here are Ahmed's certifications:", ["certifications"], true, "The verification links are in the Certifications section of Normal mode."),
  },
  {
    label: "Games",
    question: "What games has he built?",
    getAnswer: () =>
      answer("Ahmed builds small browser games over weekends, just for fun:", ["games"], true, "Ask me how any of them works or how to play it."),
  },
  {
    label: "Open source",
    question: "What open-source work has he done?",
    getAnswer: () =>
      answer("Here is Ahmed's open-source work, and the tools he rebuilt from scratch:", ["open-source", "build-your-own-x"], false, "Ask me about any of them for more details."),
  },
  {
    label: "Books",
    question: "Which books does he recommend?",
    getAnswer: () =>
      answer("Here is a selection of books Ahmed enjoyed:", ["books"], false, "These are not all the books he has read. Ask me what any of them is about."),
  },
  {
    label: "Articles & videos",
    question: "What articles and videos has he published?",
    getAnswer: () =>
      answer("Here is what Ahmed has published:", ["articles", "youtube"], false, "Ask me about a topic and I can point you to the right one."),
  },
  {
    label: "Contact",
    question: "How can I contact him?",
    getAnswer: () =>
      [
        "You can reach Ahmed here:",
        sections.connect.items
          .map((item) => `- ${item.title}: ${item.url?.replace("mailto:", "")}`)
          .join("\n"),
      ].join("\n\n"),
  },
];

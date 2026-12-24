import type { Metadata } from "next";
import StoryMode from "@/components/modes/StoryMode";

export const metadata: Metadata = {
  title: "Story Mode",
  description:
    "Ahmed Saber's portfolio as short full-screen slides: experience, projects, skills, open source, games and more.",
  // The same content is on the homepage, which is the page to rank.
  robots: { index: false, follow: true },
  // Self-canonical: a noindex page shouldn't canonicalize to "/".
  alternates: { canonical: "/story/" },
};

export default function StoryPage() {
  return <StoryMode />;
}

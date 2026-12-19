import type { Metadata } from "next";
import AIMode from "@/components/modes/AIMode";

export const metadata: Metadata = {
  title: "AI Mode",
  description:
    "Ask an AI assistant about Ahmed Saber's experience, projects and skills.",
  // Rendered on the client, so there's no text worth indexing here.
  robots: { index: false, follow: true },
  // Self-canonical: a noindex page shouldn't canonicalize to "/".
  alternates: { canonical: "/ai/" },
};

export default function AIPage() {
  return <AIMode />;
}

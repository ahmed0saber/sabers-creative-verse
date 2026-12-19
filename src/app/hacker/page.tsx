import type { Metadata } from "next";
import HackerMode from "@/components/modes/HackerMode";

export const metadata: Metadata = {
  title: "Hacker Mode",
  description:
    "Explore Ahmed Saber's portfolio through a command-line terminal interface.",
  // Rendered on the client, so there's no text worth indexing here.
  robots: { index: false, follow: true },
  // Self-canonical: a noindex page shouldn't canonicalize to "/".
  alternates: { canonical: "/hacker/" },
};

export default function HackerPage() {
  return <HackerMode />;
}

import type { Metadata } from "next";
import DesktopMode from "@/components/modes/DesktopMode";

export const metadata: Metadata = {
  title: "Desktop Mode",
  description:
    "Explore Ahmed Saber's portfolio as a small operating system, where every section is an app in its own window.",
  // The same content is on the homepage, which is the page to rank.
  robots: { index: false, follow: true },
  // Self-canonical: a noindex page shouldn't canonicalize to "/".
  alternates: { canonical: "/desktop/" },
};

export default function DesktopPage() {
  return <DesktopMode />;
}

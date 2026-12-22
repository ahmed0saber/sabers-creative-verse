import type { Metadata } from "next";
import DevMode from "@/components/modes/DevMode";

export const metadata: Metadata = {
  title: "Dev Mode",
  description:
    "Explore Ahmed Saber's portfolio as a VS Code-style workspace: projects, experience and skills as files and folders.",
  // Self-canonical: this is its own page, not a copy of the homepage.
  alternates: { canonical: "/dev/" },
};

export default function DevPage() {
  return <DevMode />;
}

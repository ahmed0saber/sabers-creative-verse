import type { Metadata } from "next";
import DevMode from "@/components/modes/DevMode";

export const metadata: Metadata = {
  title: "Dev Mode",
  description:
    "Explore Ahmed Saber's portfolio as a VS Code-style workspace: projects, experience and skills as files and folders.",
  // Same content as the homepage, so point search engines at "/".
  alternates: { canonical: "/" },
};

export default function DevPage() {
  return <DevMode />;
}

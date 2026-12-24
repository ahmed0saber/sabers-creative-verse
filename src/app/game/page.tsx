import type { Metadata } from "next";
import GameMode from "@/components/modes/GameMode";

export const metadata: Metadata = {
  title: "Game Mode",
  description:
    "Walk around a small pixel town where every building is a section of Ahmed Saber's portfolio.",
  // The same content is on the homepage, which is the page to rank.
  robots: { index: false, follow: true },
  // Self-canonical: a noindex page shouldn't canonicalize to "/".
  alternates: { canonical: "/game/" },
};

export default function GamePage() {
  return <GameMode />;
}

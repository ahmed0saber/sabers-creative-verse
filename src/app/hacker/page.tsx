import type { Metadata } from "next";
import HackerMode from "@/components/modes/HackerMode";

export const metadata: Metadata = { title: "Hacker Mode" };

export default function HackerPage() {
  return <HackerMode />;
}

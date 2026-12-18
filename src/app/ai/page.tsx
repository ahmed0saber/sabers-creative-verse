import type { Metadata } from "next";
import AIMode from "@/components/modes/AIMode";

export const metadata: Metadata = { title: "AI Mode" };

export default function AIPage() {
  return <AIMode />;
}

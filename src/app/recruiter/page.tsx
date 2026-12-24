import type { Metadata } from "next";
import RecruiterMode from "@/components/modes/RecruiterMode";

export const metadata: Metadata = {
  title: "Recruiter Mode",
  description:
    "Ahmed Saber's experience, projects, skills and education on one page.",
  // A shorter copy of the homepage, which is the page to rank.
  robots: { index: false, follow: true },
  // Self-canonical: a noindex page shouldn't canonicalize to "/".
  alternates: { canonical: "/recruiter/" },
};

export default function RecruiterPage() {
  return <RecruiterMode />;
}

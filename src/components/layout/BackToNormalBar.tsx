import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Global "Back to Normal Mode" bar. The Navbar shows it under the header on
// every alternative mode (Recruiter, Story, Desktop, Game, Dev, Hacker, AI), so it looks and sits the same
// everywhere. Mode pages offset their content by pt-[122px]: the 90px header
// plus this bar's 32px (h-8).
const BackToNormalBar = () => (
  <div className="h-8 bg-background border-t border-border">
    <div className="container mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none transition-fast"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Normal Mode
      </Link>
    </div>
  </div>
);

export default BackToNormalBar;

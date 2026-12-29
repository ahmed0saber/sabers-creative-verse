import { lastUpdatedMonthYear } from "@/data/profile";

// Enough copies for one half of the track to fill a wide screen.
const COPIES_PER_HALF = 4;

// The strip under the header. The track holds two identical halves and slides
// by exactly one of them, so the loop has no visible seam. Only the first copy
// is exposed to keyboards and screen readers. Styles: .update-marquee in index.css.
const UpdateMarquee = () => (
  <div className="update-marquee h-[26px] bg-primary/5 border-t border-border text-xs font-mono text-muted-foreground">
    <div className="update-marquee-track">
      {[0, 1].map((half) => (
        <div key={half} className="update-marquee-half">
          {Array.from({ length: COPIES_PER_HALF }, (_, copy) => {
            const isDuplicate = half > 0 || copy > 0;
            return (
              <div key={copy} className="update-marquee-item" aria-hidden={isDuplicate || undefined}>
                <span className="inline-flex items-center">
                  <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse" />
                  Last updated: {lastUpdatedMonthYear}
                </span>
                <span>
                  My portfolio may get outdated, but my LinkedIn doesn't —{" "}
                  <a
                    href="https://www.linkedin.com/in/ahmed0saber/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Let's connect on LinkedIn"
                    tabIndex={isDuplicate ? -1 : undefined}
                    className="text-foreground underline underline-offset-2 hover:no-underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-current transition-fast"
                  >
                    let's connect
                  </a>
                  !
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

export default UpdateMarquee;

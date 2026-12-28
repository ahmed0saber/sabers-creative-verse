"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Github, MapPin } from "lucide-react";
import { Card } from "../../../ui/card";
import { Badge } from "../../../ui/badge";
import { Button } from "../../../ui/button";
import { CardDetailsDialog } from "@/components/ui/card-details-dialog";
import { useCallback, useEffect, useRef, useState } from "react";
import { Project } from "@/types/Project";
import { cn } from "@/lib/utils";

const ImageSlider = ({
  project,
  index,
  onChange,
  className,
}: {
  project: Project;
  index: number;
  onChange: (index: number) => void;
  className?: string;
}) => {
  const count = project.images.length;
  const step = (delta: number) => onChange((index + delta + count) % count);

  return (
    <div className={cn("relative w-full group overflow-hidden bg-muted", className)}>
      {/* Frames match the screenshots' 16:10 size (1600x1000), so images fill them
          exactly. object-contain keeps any off-size image from being cropped. */}
      <img
        src={`/images/projects/${project.images[index]}`}
        alt={project.title}
        className="w-full h-full aspect-[16/10] object-contain transition-fast"
        width={720}
        height={450}
        loading="lazy"
        decoding="async"
      />

      {count > 1 && (
        <>
          <button
            aria-label="Previous image"
            onClick={() => step(-1)}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 rounded-full md:opacity-0 opacity-1 group-hover:opacity-100 transition-fast focus-visible:opacity-100"
          >
            <ChevronLeft className="h-4 w-4 text-white" />
          </button>
          <button
            aria-label="Next image"
            onClick={() => step(1)}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 rounded-full md:opacity-0 opacity-1 group-hover:opacity-100 transition-fast focus-visible:opacity-100"
          >
            <ChevronRight className="h-4 w-4 text-white" />
          </button>
        </>
      )}

      <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
        {index + 1} / {count}
      </div>
    </div>
  );
};

/**
 * One row of image thumbnails that scrolls sideways (swipe, wheel, trackpad
 * or the arrow buttons) and keeps the selected image in view.
 */
const ThumbnailSlider = ({
  project,
  index,
  onChange,
}: {
  project: Project;
  index: number;
  onChange: (index: number) => void;
}) => {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 1);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure]);

  // Bring the selected thumbnail into view. Scrolls the strip only, never the
  // dialog around it (which scrollIntoView could do).
  useEffect(() => {
    const track = trackRef.current;
    const item = track?.children[index] as HTMLElement | undefined;
    if (!track || !item) return;
    // Item edges inside the strip, widened by the strip's 4px padding (p-1)
    // so the selected ring isn't cut off.
    const left = Math.max(item.offsetLeft - track.offsetLeft - 4, 0);
    const right = item.offsetLeft - track.offsetLeft + item.offsetWidth + 4;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduce ? "auto" : "smooth";
    if (left < track.scrollLeft) track.scrollTo({ left, behavior });
    else if (right > track.scrollLeft + track.clientWidth)
      track.scrollTo({ left: right - track.clientWidth, behavior });
  }, [index]);

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  const arrowClass =
    "absolute top-1/2 -translate-y-1/2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm backdrop-blur transition-smooth " +
    "hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="relative">
      {canPrev && (
        <button type="button" aria-label="Scroll thumbnails left" onClick={() => scrollBy(-1)} className={cn(arrowClass, "left-1")}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      <ul
        ref={trackRef}
        onScroll={measure}
        aria-label="Project images"
        className="flex gap-2 overflow-x-auto overscroll-x-contain p-1 -m-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {project.images.map((image, i) => (
          <li key={image} className="w-24 sm:w-28 shrink-0">
            <button
              type="button"
              onClick={() => onChange(i)}
              aria-label={`Show image ${i + 1} of ${project.images.length}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "block w-full overflow-hidden rounded-md border-2 bg-muted transition-fast",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                i === index ? "border-primary" : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <img
                src={`/images/projects/${image}`}
                alt=""
                className="w-full aspect-[16/10] object-contain"
                width={160}
                height={100}
                loading="lazy"
                decoding="async"
              />
            </button>
          </li>
        ))}
      </ul>
      {canNext && (
        <button type="button" aria-label="Scroll thumbnails right" onClick={() => scrollBy(1)} className={cn(arrowClass, "right-1")}>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

/** The one or two labels that set a project apart, on the card image and in the details view. */
const ProjectHighlights = ({
  project,
  className,
  badgeClassName = "hover:bg-primary",
}: {
  project: Project;
  className?: string;
  badgeClassName?: string;
}) => (
  <ul aria-label="Highlights" className={cn("flex flex-wrap gap-1.5", className)}>
    {project.highlights.map((highlight) => (
      <li key={highlight} className="flex">
        <Badge className={cn("text-xs", badgeClassName)}>{highlight}</Badge>
      </li>
    ))}
  </ul>
);

/** Takes the place of the live demo link on the project that is this website. */
const AlreadyHere = () => (
  <span className="inline-flex h-9 items-center gap-2 rounded-md border border-dashed border-input px-3 text-sm font-medium text-muted-foreground">
    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
    {/* Shorter on narrow phones, where the full text doesn't fit on one line. */}
    <span>
      You&apos;re <span className="max-[374px]:hidden">already </span>here
    </span>
  </span>
);

const ProjectLinks = ({ project }: { project: Project }) => (
  <>
    {project.githubUrl && (
      <Button variant="ghost" size="sm" asChild className="p-2">
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open GitHub repository"
        >
          <Github className="h-4 w-4" />
        </a>
      </Button>
    )}
    {project.isCurrentSite ? (
      <AlreadyHere />
    ) : project.demoUrl && (
      <Button variant="ghost" size="sm" asChild className="p-2">
        <a
          href={project.demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open live demo"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </Button>
    )}
  </>
);

export default function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  // Shared with the full-screen view, so it opens on the image being shown.
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);

  return (
    <Card
      key={project.id}
      className="bg-card border-border transition-fast shadow-sm animate-fade-up flex flex-col"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="relative">
        <ImageSlider
          project={project}
          index={currentImageIndex}
          onChange={setCurrentImageIndex}
          className="rounded-t-lg"
        />
        {/* Dark in both themes, because the screenshots are mostly light. */}
        <ProjectHighlights
          project={project}
          className="pointer-events-none absolute right-2 top-2 justify-end"
          badgeClassName="bg-black/80 text-white"
        />
      </div>

      <div className="p-4 sm:p-5 w-auto flex-1 flex flex-col">
        <h3 className="text-lg font-semibold mb-2">{project.title}</h3>
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2 sm:line-clamp-3">
          {project.description}
        </p>

        <div className="flex flex-wrap items-stretch gap-1 mb-3 mt-auto">
          {project.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {project.tags.length > 3 && (
            <div className="relative group flex">
              <Badge variant="secondary" className="text-xs">
                +{project.tags.length - 3}
              </Badge>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 px-2 py-1 text-foreground bg-card border border-border rounded text-xs opacity-0 group-hover:opacity-100 transition-smooth pointer-events-none whitespace-nowrap">
                {project.tags.slice(3).map((tag) => (
                  <span key={tag} className="block">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 max-w-full">
          <ProjectLinks project={project} />
          <CardDetailsDialog
            title={project.title}
            description={project.story ? "Project details and the story behind it" : "Project details"}
            triggerClassName="ml-auto"
            contentClassName="max-w-6xl"
          >
            {/* Images on the right (on top on small screens), details on the left. */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-10">
              <div className="space-y-3 lg:order-2 lg:sticky lg:top-8 lg:self-start">
                <ImageSlider
                  project={project}
                  index={currentImageIndex}
                  onChange={setCurrentImageIndex}
                  className="rounded-lg border border-border"
                />
                {project.images.length > 1 && (
                  <ThumbnailSlider
                    project={project}
                    index={currentImageIndex}
                    onChange={setCurrentImageIndex}
                  />
                )}
              </div>

              <div className="space-y-6 lg:order-1">
                <ProjectHighlights project={project} />
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {project.details ?? project.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {(project.githubUrl || project.demoUrl) && (
                  <div className="flex flex-wrap gap-2">
                    {project.isCurrentSite ? (
                      <AlreadyHere />
                    ) : project.demoUrl && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          Live demo
                        </a>
                      </Button>
                    )}
                    {project.githubUrl && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                          <Github className="h-4 w-4" aria-hidden="true" />
                          Source code
                        </a>
                      </Button>
                    )}
                  </div>
                )}

                {project.story && (
                  <div>
                    <h3 className="font-medium mb-3">Project Story</h3>
                    <div className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                      {project.story}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardDetailsDialog>
        </div>
      </div>
    </Card>
  );
}

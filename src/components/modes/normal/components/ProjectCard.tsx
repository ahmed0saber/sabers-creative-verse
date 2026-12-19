"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Github } from "lucide-react";
import { Card } from "../../../ui/card";
import { Badge } from "../../../ui/badge";
import { Button } from "../../../ui/button";
import { CardDetailsDialog } from "@/components/ui/card-details-dialog";
import { useState } from "react";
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
    <div className={cn("relative w-full group overflow-hidden", className)}>
      <img
        src={`/images/projects/${project.images[index]}`}
        alt={project.title}
        className="w-full h-full aspect-[16/9] object-cover transition-fast"
        width={720}
        height={405}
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
    {project.demoUrl && (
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
      <ImageSlider
        project={project}
        index={currentImageIndex}
        onChange={setCurrentImageIndex}
        className="rounded-t-lg"
      />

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
          >
            <div className="space-y-6">
              <ImageSlider
                project={project}
                index={currentImageIndex}
                onChange={setCurrentImageIndex}
                className="rounded-lg border border-border"
              />

              <p className="text-muted-foreground leading-relaxed">{project.description}</p>

              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>

              {(project.githubUrl || project.demoUrl) && (
                <div className="flex flex-wrap gap-2">
                  {project.demoUrl && (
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
          </CardDetailsDialog>
        </div>
      </div>
    </Card>
  );
}

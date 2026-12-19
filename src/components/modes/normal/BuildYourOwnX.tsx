import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Github } from "lucide-react";
import buildYourOwnXProjects from "@/data/build-x-projects";
import { Carousel } from '@/components/ui/carousel';

const BuildYourOwnXSection = () => {
  return (
    <section id="buildyourownx" className="py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Carousel
          label="Build Your Own X projects"
          size="md"
          header={
            <div className="animate-fade-up">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Build Your Own X
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">
                Hands-on projects where I rebuild popular tools and systems from
                scratch to understand how they work
              </p>
            </div>
          }
        >
          {buildYourOwnXProjects.map((project, index) => (
            <Card
              key={project.id}
              className="overflow-hidden bg-card border-border transition-fast shadow-sm animate-fade-up flex flex-col"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="p-6 w-full flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold">{project.title}</h3>
                </div>

                <p className="text-muted-foreground text-sm mb-4">
                  {project.description}
                </p>

                <div className="mt-auto pt-2 flex gap-2">
                  {project.demoUrl && (
                    <Button size="sm" asChild className="flex-1 group h-10">
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Live demo of ${project.title}`}
                      >
                        <ExternalLink className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" aria-hidden="true" />
                        Live Demo
                      </a>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="flex-1 group h-10"
                  >
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} on GitHub`}
                    >
                      <Github className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" aria-hidden="true" />
                      {project.demoUrl ? "GitHub" : "Explore on GitHub"}
                    </a>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </Carousel>
      </div>
    </section>
  );
};

export default BuildYourOwnXSection;

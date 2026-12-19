import ProjectCard from '@/components/modes/normal/components/ProjectCard';
import projects from '@/data/projects';
import { Carousel } from '@/components/ui/carousel';

const ProjectsSection = () => {
  return (
    <section id="projects" className="py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Carousel
          label="Projects"
          size="md"
          header={
            <div className="animate-fade-up">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Hobby & Side Projects
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">
                Showcasing my work across personal projects
              </p>
            </div>
          }
        >
          {projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
        </Carousel>
      </div>
    </section>
  );
};

export default ProjectsSection;
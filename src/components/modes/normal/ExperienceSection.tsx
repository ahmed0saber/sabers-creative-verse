import experience from '@/data/experience';
import { Briefcase, Calendar, Building } from 'lucide-react';
import { Carousel } from '@/components/ui/carousel';

const ExperienceSection = () => {
  return (
    <section id="experience" className="py-20 bg-card/30">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Carousel
          label="Work experience"
          size="xl"
          header={
            <div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Work Experience
              </h2>
              <p className="text-muted-foreground">My professional journey and contributions</p>
            </div>
          }
        >
          {experience.map((item) => (
            <div
              key={`${item.company}-${item.title}`}
              className="bg-card rounded-lg border border-border p-5 sm:p-6 lg:p-8 shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Left column - Basic info */}
                <div className="lg:col-span-1">
                  <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <Briefcase className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-3">{item.title}</h3>

                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Building className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span className="font-medium">{item.company}</span>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-muted-foreground mb-3">
                    <Calendar className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex flex-col">
                      {item.period.map((p, i) => (
                        <span key={i}>{p}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs sm:text-sm mb-4">
                    <span className="px-2 py-1 bg-secondary rounded-md">{item.type}</span>
                    <span className="px-2 py-1 bg-secondary rounded-md">{item.location}</span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {item.technologies.map((tech, i) => (
                      <span key={i} className="px-2 py-1 bg-muted text-xs rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right column - Details */}
                <div className="lg:col-span-2 mt-4 lg:mt-0">
                  <p className="text-muted-foreground mb-4 text-sm sm:text-base leading-relaxed">{item.description}</p>

                  <h4 className="font-medium mb-3 text-sm sm:text-base">Key Responsibilities:</h4>
                  <ul className="space-y-2 sm:space-y-3">
                    {item.responsibilities.map((responsibility, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-foreground flex-shrink-0 mt-2" aria-hidden="true"></span>
                        <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{responsibility}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </Carousel>
      </div>
    </section>
  );
};

export default ExperienceSection;
import experience from '@/data/experience';
import { Briefcase, Calendar, Building, MapPin } from 'lucide-react';
import { Carousel } from '@/components/ui/carousel';
import { CardDetailsDialog } from '@/components/ui/card-details-dialog';
import { cn } from '@/lib/utils';

type Experience = (typeof experience)[number];

// How much of each list the compact card shows: [mobile, desktop (lg+)].
// The rest stays in the HTML (hidden with CSS) and in the full-screen view.
const RESPONSIBILITIES = [2, 4] as const;
const TECHNOLOGIES = [6, 10] as const;

/** Hidden below lg past the mobile limit, hidden everywhere past the desktop limit. */
const visibility = (index: number, [mobile, desktop]: readonly [number, number], display = 'lg:flex') =>
  cn(index >= mobile && 'hidden', index >= mobile && index < desktop && display);

const ExperienceDetails = ({ item }: { item: Experience }) => (
  <div className="space-y-6">
    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        <span>
          {item.type} · {item.location}
        </span>
      </div>
    </div>

    <p className="text-muted-foreground leading-relaxed">{item.description}</p>

    <div>
      <h3 className="font-medium mb-3">Key Responsibilities</h3>
      <ul className="space-y-3">
        {item.responsibilities.map((responsibility, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-foreground flex-shrink-0 mt-2" aria-hidden="true"></span>
            <span className="text-sm text-muted-foreground leading-relaxed">{responsibility}</span>
          </li>
        ))}
      </ul>
    </div>

    <div>
      <h3 className="font-medium mb-3">Technologies</h3>
      <div className="flex flex-wrap gap-1.5">
        {item.technologies.map((tech, i) => (
          <span key={i} className="px-2 py-1 bg-muted text-xs rounded">
            {tech}
          </span>
        ))}
      </div>
    </div>
  </div>
);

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
              <p className="text-xl text-muted-foreground max-w-2xl">My professional journey and contributions</p>
            </div>
          }
        >
          {experience.map((item) => {
            const hiddenTechMobile = item.technologies.length - TECHNOLOGIES[0];
            const hiddenTechDesktop = item.technologies.length - TECHNOLOGIES[1];
            const hiddenDutiesMobile = item.responsibilities.length - RESPONSIBILITIES[0];
            const hiddenDutiesDesktop = item.responsibilities.length - RESPONSIBILITIES[1];

            return (
              <div
                key={`${item.company}-${item.title}`}
                className="relative bg-card rounded-lg border border-border p-4 sm:p-6 lg:p-7 shadow-sm"
              >
                <CardDetailsDialog
                  title={`${item.title} at ${item.company}`}
                  description={item.period.join(' · ')}
                  triggerClassName="absolute right-3 top-3 sm:right-4 sm:top-4"
                >
                  <ExperienceDetails item={item} />
                </CardDetailsDialog>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
                  {/* Left column - Basic info */}
                  <div className="lg:col-span-1">
                    <div className="hidden sm:flex w-10 h-10 rounded-full bg-primary/10 text-primary items-center justify-center mb-3">
                      <Briefcase className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold mb-2 pr-12 sm:pr-0">{item.title}</h3>

                    <div className="flex items-center gap-2 text-muted-foreground mb-1.5">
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

                    <div className="flex flex-wrap gap-1.5 text-xs sm:text-sm mb-3">
                      <span className="px-2 py-0.5 bg-secondary rounded-md">{item.type}</span>
                      <span className="px-2 py-0.5 bg-secondary rounded-md">{item.location}</span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {item.technologies.map((tech, i) => (
                        <span key={i} className={cn('px-2 py-1 bg-muted text-xs rounded', visibility(i, TECHNOLOGIES, 'lg:inline'))}>
                          {tech}
                        </span>
                      ))}
                      {hiddenTechMobile > 0 && (
                        <span className="lg:hidden px-2 py-1 text-xs rounded text-muted-foreground">+{hiddenTechMobile} more</span>
                      )}
                      {hiddenTechDesktop > 0 && (
                        <span className="hidden lg:inline px-2 py-1 text-xs rounded text-muted-foreground">+{hiddenTechDesktop} more</span>
                      )}
                    </div>
                  </div>

                  {/* Right column - Details */}
                  <div className="lg:col-span-2 mt-1 lg:mt-0">
                    <p className="text-muted-foreground mb-3 text-sm sm:text-base leading-relaxed line-clamp-3 lg:line-clamp-none lg:pr-12">
                      {item.description}
                    </p>

                    <h4 className="font-medium mb-2 text-sm sm:text-base">Key Responsibilities:</h4>
                    <ul className="space-y-1.5 sm:space-y-2">
                      {item.responsibilities.map((responsibility, i) => (
                        <li key={i} className={cn('flex items-start gap-3', visibility(i, RESPONSIBILITIES))}>
                          <span className="w-1.5 h-1.5 rounded-full bg-foreground flex-shrink-0 mt-2" aria-hidden="true"></span>
                          <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2 lg:line-clamp-none">
                            {responsibility}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {hiddenDutiesMobile > 0 && (
                      <p className="lg:hidden mt-2 pl-[1.125rem] text-xs text-muted-foreground">+{hiddenDutiesMobile} more</p>
                    )}
                    {hiddenDutiesDesktop > 0 && (
                      <p className="hidden lg:block mt-2 pl-[1.125rem] text-sm text-muted-foreground">+{hiddenDutiesDesktop} more</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
};

export default ExperienceSection;

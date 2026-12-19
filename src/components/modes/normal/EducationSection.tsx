import education from '@/data/education';
import { GraduationCap, Calendar, MapPin } from 'lucide-react';
import { Carousel } from '@/components/ui/carousel';
import { CardDetailsDialog } from '@/components/ui/card-details-dialog';
import { cn } from '@/lib/utils';

type Education = (typeof education)[number];

// Achievements the compact card shows: 2 on mobile, 3 from sm up. The rest
// stays in the HTML (hidden with CSS) and in the full-screen view.
const MOBILE_ACHIEVEMENTS = 2;
const DESKTOP_ACHIEVEMENTS = 3;

const EducationDetails = ({ item }: { item: Education }) => (
  <div className="space-y-6">
    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        <span>{item.period}</span>
      </div>
      <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        <span>{item.location}</span>
      </div>
    </div>

    <div>
      <h3 className="font-medium mb-3">Key Achievements</h3>
      <ul className="space-y-3">
        {item.achievements.map((achievement, i) => (
          <li key={i} className="text-sm text-muted-foreground flex items-start gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-foreground flex-shrink-0 mt-2" aria-hidden="true"></span>
            <span className="leading-relaxed">{achievement}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const EducationSection = () => {
  return (
    <section id="education" className="py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Carousel
          label="Education"
          size="lg"
          header={
            <div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Education
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">My academic journey and achievements</p>
            </div>
          }
        >
          {education.map((item) => {
            const hiddenMobile = item.achievements.length - MOBILE_ACHIEVEMENTS;
            const hiddenDesktop = item.achievements.length - DESKTOP_ACHIEVEMENTS;

            return (
              <div
                key={`${item.institution}-${item.degree}`}
                className="relative bg-card rounded-lg border border-border p-4 sm:p-6 shadow-sm"
              >
                <CardDetailsDialog
                  title={`${item.degree} in ${item.field}`}
                  description={item.institution}
                  triggerClassName="absolute right-3 top-3 sm:right-4 sm:top-4"
                >
                  <EducationDetails item={item} />
                </CardDetailsDialog>

                <div className="hidden sm:flex w-10 h-10 rounded-full bg-primary/10 text-primary items-center justify-center mb-3">
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-2 mb-3">
                  <h3 className="text-lg sm:text-xl font-semibold pr-12 sm:pr-0">
                    {item.degree}
                    <span className="text-muted-foreground text-sm sm:text-base"> in {item.field}</span>
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span>{item.period}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5 text-muted-foreground mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span className="font-medium">{item.institution}</span>
                  </div>
                  <span className="text-sm pl-6">{item.location}</span>
                </div>

                <h4 className="text-sm font-medium mb-2">Key Achievements:</h4>
                <ul className="space-y-1.5 sm:space-y-2">
                  {item.achievements.map((achievement, i) => (
                    <li
                      key={i}
                      className={cn(
                        'text-sm text-muted-foreground flex items-start gap-2',
                        i >= MOBILE_ACHIEVEMENTS && 'hidden',
                        i >= MOBILE_ACHIEVEMENTS && i < DESKTOP_ACHIEVEMENTS && 'sm:flex',
                      )}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-foreground flex-shrink-0 mt-2" aria-hidden="true"></span>
                      <span className="leading-relaxed line-clamp-3 sm:line-clamp-4">{achievement}</span>
                    </li>
                  ))}
                </ul>
                {hiddenMobile > 0 && (
                  <p className="sm:hidden mt-2 pl-3.5 text-xs text-muted-foreground">+{hiddenMobile} more</p>
                )}
                {hiddenDesktop > 0 && (
                  <p className="hidden sm:block mt-2 pl-3.5 text-sm text-muted-foreground">+{hiddenDesktop} more</p>
                )}
              </div>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
};

export default EducationSection;

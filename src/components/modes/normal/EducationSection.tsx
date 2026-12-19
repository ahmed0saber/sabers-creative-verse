import education from '@/data/education';
import { GraduationCap, Calendar, MapPin } from 'lucide-react';
import { Carousel } from '@/components/ui/carousel';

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
              <p className="text-muted-foreground">My academic journey and achievements</p>
            </div>
          }
        >
          {education.map((item) => (
            <div
              key={`${item.institution}-${item.degree}`}
              className="bg-card rounded-lg border border-border p-5 sm:p-6 shadow-sm"
            >
              <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-3 mb-4">
                <h3 className="text-lg sm:text-xl font-semibold">
                  {item.degree}
                  <span className="text-muted-foreground text-sm sm:text-base"> in {item.field}</span>
                </h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>{item.period}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-muted-foreground mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span className="font-medium">{item.institution}</span>
                </div>
                <span className="text-sm pl-6">{item.location}</span>
              </div>

              <h4 className="text-sm font-medium mb-2">Key Achievements:</h4>
              <ul className="space-y-2">
                {item.achievements.map((achievement, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground flex-shrink-0 mt-2" aria-hidden="true"></span>
                    <span className="leading-relaxed">{achievement}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Carousel>
      </div>
    </section>
  );
};

export default EducationSection;
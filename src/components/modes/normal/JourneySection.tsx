import journey from '@/data/journey';
import { Rocket, Calendar, ExternalLink } from 'lucide-react';
import JourneyReaderWidget from './components/JourneyReaderWidget';
import { Carousel } from '@/components/ui/carousel';

const JourneySection = () => {
  return (
    <section id="journey" className="py-20 bg-card/30">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 sm:mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            My Journey
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">{journey.headline}</p>
        </div>

        {/* Story */}
        <div className="bg-card rounded-lg border border-border p-6 sm:p-8 shadow-sm mb-12 sm:mb-16">
          <JourneyReaderWidget />
        </div>

        {/* Milestones */}
        <div className="mb-12 sm:mb-16">
          <Carousel
            label="Journey milestones"
            size="md"
            header={<h3 className="text-xl sm:text-2xl font-bold">Milestones</h3>}
          >
            {journey.milestones.map((milestone) => (
              <div
                key={milestone.year}
                className="relative flex flex-col bg-card rounded-lg border border-border p-5 sm:p-6 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Rocket className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span className="font-semibold text-foreground">{milestone.year}</span>
                  </div>
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">{milestone.title}</h3>
                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  {milestone.description}
                </p>
              </div>
            ))}
          </Carousel>
        </div>

        {/* References */}
        <div>
          <Carousel
            label="Journey references"
            size="sm"
            header={<h3 className="text-xl sm:text-2xl font-bold">References</h3>}
          >
            {journey.references.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 bg-card rounded-lg border border-border p-4 shadow-sm hover:border-foreground/30 transition-smooth group"
              >
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-foreground flex-shrink-0 transition-smooth" aria-hidden="true" />
                <span className="text-sm text-muted-foreground group-hover:text-foreground transition-smooth leading-snug">
                  {ref.label}
                </span>
              </a>
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default JourneySection;

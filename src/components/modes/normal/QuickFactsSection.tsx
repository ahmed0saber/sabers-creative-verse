import { Briefcase, Code2, Globe2, MapPin, Users, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { quickFacts } from "@/data/profile";

const icons: Record<string, ReactNode> = {
  Role: <Briefcase className="h-5 w-5" />,
  "Based in": <MapPin className="h-5 w-5" />,
  Experience: <Clock className="h-5 w-5" />,
  Teams: <Globe2 className="h-5 w-5" />,
  "Core stack": <Code2 className="h-5 w-5" />,
  Community: <Users className="h-5 w-5" />,
};

const QuickFactsSection = () => {
  return (
    <section id="facts" aria-labelledby="facts-heading" className="py-16 sm:py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12">
          <h2 id="facts-heading" className="text-3xl md:text-5xl font-bold mb-6">
            At a Glance
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">The essentials, in one place</p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {quickFacts.map((fact) => (
            // A <dl> may only hold <div>s whose children are <dt>/<dd>, so the
            // icon lives inside the <dt> and is pinned to the card's left edge.
            <Card
              key={fact.label}
              className="relative bg-card border-border p-5 pl-[4.75rem] sm:p-6 sm:pl-20 card-elevated"
            >
              <dt className="text-sm text-muted-foreground mb-1">
                <span
                  className="absolute left-5 top-5 sm:left-6 sm:top-6 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"
                  aria-hidden="true"
                >
                  {icons[fact.label]}
                </span>
                {fact.label}
              </dt>
              <dd className="font-medium leading-snug">{fact.value}</dd>
            </Card>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default QuickFactsSection;

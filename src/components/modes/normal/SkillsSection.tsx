import { Card } from '@/components/ui/card';
import { Carousel } from '@/components/ui/carousel';
import { Marquee } from '@/components/ui/marquee';
import skillsCategories from '@/data/skills';

const additionalSkills = [
  'REST APIs', 'GraphQL', 'Jest', 'Cypress', 'Webpack', 'Vite', 'Figma',
  'Sanity', 'MySQL', 'SQLite', 'Socket.IO', 'ElectronJS', 'Styled Components',
  'Framer Motion', 'GSAP', 'Three.js', 'D3.js', 'Chart.js',
  'Deno', 'Deno Deploy', 'Vercel', 'React Native', 'Expo',
];

const SkillsSection = () => {
  return (
    <section id="skills" className="py-20 bg-gradient-subtle">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 animate-fade-up">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Skills & Expertise
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Technologies and tools I work with to bring ideas to life
          </p>
        </div>

        {skillsCategories.map((category) => (
          <div key={category.name} className="mb-12">
            <Carousel
              label={`${category.name} skills`}
              size="xs"
              header={
                <h3 className="text-2xl font-semibold text-foreground">
                  {category.name}
                </h3>
              }
            >
              {category.skills.map((skill) => (
                <Card
                  key={skill.name}
                  className="p-4 bg-card border-border transition-fast shadow-sm flex flex-col items-center justify-center cursor-default hover:border-primary/50"
                >
                  <div className="text-center flex flex-col items-center justify-center gap-4">
                    <img
                      src={`/images/skills/${skill.icon}`}
                      alt=""
                      className="inline-block h-12"
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                    />
                    <h4 className="text-sm font-medium">{skill.name}</h4>
                  </div>
                </Card>
              ))}
            </Carousel>
          </div>
        ))}

        {/* Additional skills */}
        <div className="mt-16">
          <Marquee
            label="Also experienced with"
            header={
              <h3 id="also-experienced" className="text-xl font-semibold text-muted-foreground">
                Also experienced with
              </h3>
            }
            items={additionalSkills.map((tech) => (
              <span key={tech} className="inline-block whitespace-nowrap px-4 py-2 bg-secondary/30 border border-border rounded-full text-sm">
                {tech}
              </span>
            ))}
          />
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;

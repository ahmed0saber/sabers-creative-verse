import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import socialPlatforms from '@/data/social-platforms';
import { Carousel } from '@/components/ui/carousel';

const ConnectSection = () => {
  return (
    <section id="connect" className="py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Social Media Cards */}
        <Carousel
          label="Social platforms"
          size="md"
          header={
            <div className="animate-fade-up">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 text-glow">
                Let's Connect
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">
                Whether you're interested in discussing a project, have a question about my content,
                or just want to chat about technology, I'd love to hear from you. Choose your
                preferred platform below or send me a direct email.
              </p>
            </div>
          }
        >
          {socialPlatforms.map((platform, index) => (
            <Card
              key={platform.name}
              className="p-6 bg-card border-border hover:border-primary/50 transition-smooth animate-fade-up flex flex-col"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-full flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {platform.icon}
                    <h3 className="text-xl font-semibold">{platform.name}</h3>
                  </div>
                  {platform.followers && (
                    <div className="text-right">
                      <div className="text-sm opacity-80">Followers</div>
                      <div className="font-semibold">{platform.followers}</div>
                    </div>
                  )}
                </div>

                <p className="text-sm text-muted-foreground mb-4">
                  {platform.description}
                </p>

                <div className="text-sm text-muted-foreground mb-4">
                  {platform.handle}
                </div>

                <Button
                  asChild
                  variant="outline"
                  className="w-full transition-smooth mt-auto"
                >
                  <a
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    {platform.name === 'Email' ? 'Send Email' : `Follow on ${platform.name}`}
                  </a>
                </Button>
              </div>
            </Card>
          ))}
        </Carousel>
      </div>
    </section>
  );
};

export default ConnectSection;
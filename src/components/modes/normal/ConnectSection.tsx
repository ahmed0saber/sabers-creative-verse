import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Linkedin,
  Mail,
  ExternalLink,
  Users,
} from 'lucide-react';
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
          className="mb-16"
          header={
            <div className="animate-fade-up">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 text-glow">
                Let's Connect
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">
                I'm always excited to connect with fellow developers, creators, and tech enthusiasts.
                Reach out on any platform you prefer!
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

        {/* Contact Form Alternative */}
        <div className="max-w-2xl animate-fade-up" style={{ animationDelay: '0.8s' }}>
          <Card className="p-8 bg-card border-border hover:border-primary/50 transition-smooth">
            <Users className="h-12 w-12 text-primary mb-6" />
            <h3 className="text-2xl font-bold mb-4">Ready to Collaborate?</h3>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Whether you're interested in discussing a project, have a question about my content,
              or just want to chat about technology, I'd love to hear from you. Choose your
              preferred platform above or send me a direct email.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button asChild size="lg">
                <a href="mailto:ahmed0saber33@gmail.com" target="_blank" rel="noopener noreferrer">
                  <Mail className="h-5 w-5 mr-2" />
                  Send Email
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="https://linkedin.com/in/ahmed0saber" target="_blank" rel="noopener noreferrer">
                  <Linkedin className="h-5 w-5 mr-2" />
                  LinkedIn
                </a>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default ConnectSection;
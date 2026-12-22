import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Github, Star, GitFork, GitPullRequest, FolderGit2 } from 'lucide-react';
import openSourceProjects from '@/data/opensource-projects';
import { CardDetailsDialog } from '@/components/ui/card-details-dialog';
import { Carousel } from '@/components/ui/carousel';
import { OpenSourceProject } from '@/types/OpenSourceProject';

// What each card highlights: my work on others' projects, or what my own
// projects have achieved. The icon stands for the role: sending changes to a
// repository, or owning one.
const highlights = {
    contributor: { label: 'My contribution', icon: GitPullRequest },
    maintainer: { label: 'Achievement', icon: FolderGit2 },
};

const formatCount = (count: number) =>
    count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count;

const RepoStats = ({ project }: { project: OpenSourceProject }) => (
    <div className="flex items-center gap-4 text-sm tabular-nums text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
            <Star className="h-4 w-4" aria-hidden="true" />
            {formatCount(project.stars)}
            <span className="sr-only"> stars</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
            <GitFork className="h-4 w-4" aria-hidden="true" />
            {formatCount(project.forks)}
            <span className="sr-only"> forks</span>
        </span>
    </div>
);

/** Everything about one project, untruncated, for the full-screen view. */
const OpenSourceDetails = ({ project }: { project: OpenSourceProject }) => {
    const { label } = highlights[project.role];

    return (
        <div className="space-y-8">
            <div>
                <h3 className="mb-3 text-lg font-semibold text-primary sm:text-xl">{label}</h3>
                <p className="leading-relaxed text-muted-foreground">{project.contributions}</p>
            </div>

            <div>
                <h3 className="mb-3 font-medium">About the project</h3>
                <p className="mb-4 leading-relaxed text-muted-foreground">{project.description}</p>
                <RepoStats project={project} />
            </div>

            <div>
                <h3 className="mb-3 font-medium">Technologies and topics</h3>
                <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                        </Badge>
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {project.pullRequestsUrl && (
                    <Button size="sm" asChild>
                        <a href={project.pullRequestsUrl} target="_blank" rel="noopener noreferrer">
                            <GitPullRequest className="h-4 w-4" aria-hidden="true" />
                            My pull requests
                        </a>
                    </Button>
                )}
                <Button variant="outline" size="sm" asChild>
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github className="h-4 w-4" aria-hidden="true" />
                        Repository
                    </a>
                </Button>
            </div>
        </div>
    );
};

/**
 * One continuous surface: the highlight's heading leads by size and weight.
 * Its text is cut to five lines so cards stay even; the full-screen view
 * has all of it.
 */
const OpenSourceCard = ({ project, index }: { project: OpenSourceProject; index: number }) => {
    const { label, icon: RoleIcon } = highlights[project.role];

    return (
        <Card
            className="relative bg-card border-border transition-fast shadow-sm animate-fade-up flex flex-col h-full p-5 sm:p-6"
            style={{ animationDelay: `${index * 0.1}s` }}
        >
            <CardDetailsDialog
                title={project.title}
                description={<span className="capitalize">{project.role}</span>}
                triggerClassName="absolute right-3 top-3 sm:right-4 sm:top-4"
            >
                <OpenSourceDetails project={project} />
            </CardDetailsDialog>

            <div className="mb-3 flex items-center gap-3 pr-12">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <RoleIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                    <h3 className="text-lg font-semibold leading-snug">{project.title}</h3>
                    <p className="text-sm capitalize text-muted-foreground">{project.role}</p>
                </div>
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>

            <div className="mb-6 mt-5">
                <h4 className="mb-1.5 text-base font-semibold text-primary">{label}</h4>
                <p className="text-sm leading-relaxed text-muted-foreground line-clamp-5">
                    {project.contributions}
                </p>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <RepoStats project={project} />
                <div className="flex items-center gap-2">
                    {project.pullRequestsUrl && (
                        <Button variant="outline" size="sm" asChild>
                            <a
                                href={project.pullRequestsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`My pull requests to ${project.title}`}
                            >
                                <GitPullRequest className="h-4 w-4" aria-hidden="true" />
                                My pull requests
                            </a>
                        </Button>
                    )}
                    <Button variant="outline" size="sm" asChild className={project.pullRequestsUrl && 'px-2.5'}>
                        <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} repository on GitHub`}
                        >
                            <Github className="h-4 w-4" aria-hidden="true" />
                            {!project.pullRequestsUrl && 'Repository'}
                        </a>
                    </Button>
                </div>
            </div>
        </Card>
    );
};

const OpenSourceSection = () => {
    return (
        <section id="opensource" className="py-20">
            <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <Carousel
                    label="Open-source contributions"
                    size="lg"
                    header={
                        <div className="animate-fade-up">
                            <h2 className="text-3xl md:text-5xl font-bold mb-6">
                                Open-Source Contributions
                            </h2>
                            <p className="text-xl text-muted-foreground max-w-2xl">
                                Showcasing my work across open-source contributions I maintain and contribute to
                            </p>
                        </div>
                    }
                >
                    {openSourceProjects.map((project, index) => (
                        <OpenSourceCard key={project.id} project={project} index={index} />
                    ))}
                </Carousel>
            </div>
        </section>
    );
};

export default OpenSourceSection;

interface Project {
    id: string;
    title: string;
    /** Short, one-line summary for cards and lists. */
    description: string;
    /** Full description for the project details view. Falls back to `description`. */
    details?: string;
    /** What sets the project apart (the full tech list is `tags`). Two at most, so they fit on the card image. */
    highlights: [string] | [string, string];
    tags: string[];
    images: string[];
    githubUrl?: string;
    demoUrl: string;
    /** This website itself: cards say "You're already here" instead of linking to it. */
    isCurrentSite?: boolean;
    story?: string;
}

export type { Project };

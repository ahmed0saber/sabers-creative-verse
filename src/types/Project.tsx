interface Project {
    id: string;
    title: string;
    /** Short, one-line summary for cards and lists. */
    description: string;
    /** Full description for the project details view. Falls back to `description`. */
    details?: string;
    tags: string[];
    images: string[];
    githubUrl?: string;
    demoUrl: string;
    story?: string;
}

export type { Project };

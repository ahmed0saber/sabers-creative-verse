import { Category } from "@/types/Skill";

// Within each category, skills are ordered from most to least asked for in
// job listings.
const skillsCategories: Category[] = [
    {
        name: 'Front-End',
        skills: [
            { name: 'JavaScript', icon: 'js.svg' },
            { name: 'TypeScript', icon: 'typescript.svg' },
            { name: 'React', icon: 'react.png' },
            { name: 'Next.js', icon: 'nextjs.svg' },
            { name: 'HTML', icon: 'html.svg' },
            { name: 'CSS', icon: 'css.svg' },
            { name: 'Tailwind CSS', icon: 'tailwind-css.svg' },
            { name: 'Redux', icon: 'redux.svg' },
            { name: 'TanStack Query', icon: 'tanstack-query.svg' },
            { name: 'React Router', icon: 'react-router.svg' },
            { name: 'Zustand', icon: 'zustand.png' },
            { name: 'React Native', icon: 'react.png' },
            { name: 'Expo', icon: 'expo.svg' },
            { name: 'Web Accessibility', icon: 'accessibility.svg' },
            { name: 'Sass', icon: 'sass.png' },
            { name: 'Vite', icon: 'vite.svg' },
            { name: 'Material UI', icon: 'material-ui.svg' },
            { name: 'Internationalization (i18n)', icon: 'i18n.svg' },
            { name: 'Bootstrap', icon: 'bootstrap.svg' },
            { name: 'jQuery', icon: 'jquery.png' },
            { name: 'SWR', icon: 'swr.svg' },
            { name: 'NextAuth', icon: 'nextauth.svg' },
            { name: 'Formik', icon: 'formik.svg' },
            { name: 'Yup', icon: 'yup.svg' },
            { name: 'PWA', icon: 'pwa.svg' },
            { name: 'Web Components', icon: 'web-components.svg' },
            { name: 'Web Workers', icon: 'web-workers.svg' },
        ]
    },
    {
        name: 'Back-End',
        skills: [
            { name: 'Node.js', icon: 'nodejs.svg' },
            { name: 'Python', icon: 'python.svg' },
            { name: 'Express.js', icon: 'express-js.svg' },
            { name: 'Next.js', icon: 'nextjs.svg' },
            { name: 'PostgreSQL', icon: 'postgresql.svg' },
            { name: 'MongoDB', icon: 'mongodb.svg' },
            { name: 'GraphQL', icon: 'graphql.svg' },
            { name: 'Redis', icon: 'redis.svg' },
            { name: 'Flask', icon: 'flask.svg' },
            { name: 'Socket.IO', icon: 'socket-io.svg' },
            { name: 'Deno', icon: 'deno.svg' },
            { name: 'Hono', icon: 'hono.svg' },
        ]
    },
    {
        name: 'Testing',
        skills: [
            { name: 'Jest', icon: 'jest.svg' },
            { name: 'Cypress', icon: 'cypress.svg' },
        ]
    },
    {
        name: 'DevOps & Tools',
        skills: [
            { name: 'Git', icon: 'git.svg' },
            { name: 'GitHub', icon: 'github.svg' },
            { name: 'CI/CD', icon: 'ci-cd.png' },
            { name: 'Figma', icon: 'figma.svg' },
            { name: 'Jira', icon: 'jira.svg' },
            { name: 'AI Agents', icon: 'ai-agents.svg' },
            { name: 'Claude Code', icon: 'claude-code.svg' },
            { name: 'Vercel', icon: 'vercel.svg' },
            { name: 'Serverless', icon: 'serverless.png' },
            { name: 'Cloudflare', icon: 'cloudflare.png' },
            { name: 'Microfrontends', icon: 'microfrontends.svg' },
        ]
    },
    {
        name: 'Practices',
        skills: [
            { name: 'System Design', icon: 'system-design.svg' },
            { name: 'Software Architecture', icon: 'software-architecture.svg' },
            { name: 'Design Patterns', icon: 'design-patterns.svg' },
            { name: 'Web Security', icon: 'web-security.svg' },
            { name: 'Performance Optimization', icon: 'performance.svg' },
            { name: 'Clean Code', icon: 'clean-code.svg' },
            { name: 'Code Review', icon: 'code-review.svg' },
            { name: 'Working with Legacy Code', icon: 'legacy-code.svg' },
            { name: 'Technical SEO', icon: 'technical-seo.svg' },
            { name: 'Requirements Engineering', icon: 'requirements.svg' },
            { name: 'Mentoring', icon: 'mentoring.svg' },
        ]
    },
];

export default skillsCategories;

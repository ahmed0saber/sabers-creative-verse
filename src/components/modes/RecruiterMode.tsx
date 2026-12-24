import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import certifications from "@/data/certifications";
import developerDetails from "@/data/developer-details";
import education from "@/data/education";
import experience from "@/data/experience";
import { productionUrl, profile, quickFacts } from "@/data/profile";
import projects from "@/data/projects";
import skillsCategories from "@/data/skills";
import socialPlatforms from "@/data/social-platforms";

// A résumé-style summary of the portfolio, made to be skimmed.
// The limits keep it to about two printed pages; the lists in src/data are
// already ordered with the most important entries first.
const MAX_RESPONSIBILITIES = 3;
const MAX_PROJECTS = 4;
const MAX_PROJECT_TAGS = 5;
const MAX_SKILLS = 12;

// Already in the header.
const headerFacts = ["Role", "Based in"];
const facts = quickFacts.filter(({ label }) => !headerFacts.includes(label));

const topProjects = projects
  .filter((project) => !project.isCurrentSite)
  .slice(0, MAX_PROJECTS);

const readableUrl = (url: string) =>
  url.replace(/^(https?:\/\/(www\.)?|mailto:)/, "").replace(/\/$/, "");

const contactLinks = [
  { label: "Email", url: `mailto:${profile.email}` },
  ...socialPlatforms
    .filter(({ name }) => name === "LinkedIn" || name === "GitHub")
    .map(({ name, url }) => ({ label: name, url })),
  { label: "Portfolio", url: productionUrl },
];

const linkClass =
  "underline underline-offset-4 decoration-border hover:decoration-current focus-visible:decoration-current";

const ResumeLink = ({ href, children }: { href: string; children: ReactNode }) => {
  const external = !href.startsWith("mailto:");
  return (
    <a
      href={href}
      className={linkClass}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
};

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="mt-10 print:mt-5">
    <h2
      id={id}
      className="mb-4 border-b border-border pb-2 text-lg font-bold print:mb-2 print:break-after-avoid print:pb-1 print:text-base"
    >
      {title}
    </h2>
    {children}
  </section>
);

const RecruiterMode = () => (
  <div className="recruiter-page px-4 pb-24 pt-[122px] sm:px-6 print:p-0">
    <article className="mx-auto mt-6 max-w-4xl rounded-lg border border-border bg-card p-5 sm:p-10 print:m-0 print:max-w-none print:border-0 print:p-0">
      <header>
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl print:text-2xl">{profile.name}</h1>
            <p className="mt-1 text-lg print:text-base">{profile.jobTitle}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {profile.country} ({profile.timezone})
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button asChild>
              <a href={`mailto:${profile.email}`}>
                <Mail aria-hidden="true" />
                Email me
              </a>
            </Button>
          </div>
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm print:mt-2 print:gap-y-0.5">
          {contactLinks.map(({ label, url }) => (
            <li key={label} className="min-w-0 break-words">
              <span className="text-muted-foreground">{label}: </span>
              <ResumeLink href={url}>{readableUrl(url)}</ResumeLink>
            </li>
          ))}
        </ul>
        <p className="mt-6 leading-relaxed print:mt-3 print:text-sm">{developerDetails.description}</p>
      </header>

      <Section id="recruiter-facts" title="At a glance">
        <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 print:grid-cols-2 print:gap-y-1.5">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className="font-semibold">{label}</dt>
              <dd className="text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="recruiter-experience" title="Experience">
        <ol className="space-y-6 print:space-y-3">
          {experience.map((job) => (
            <li key={job.company} className="break-inside-avoid">
              <div className="flex flex-col gap-x-6 sm:flex-row sm:justify-between print:flex-row print:justify-between">
                <div>
                  <h3 className="font-semibold">
                    {job.title}, {job.company}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {job.type} · {job.location}
                  </p>
                </div>
                <p className="shrink-0 text-sm text-muted-foreground sm:text-right print:text-right">
                  {job.period.map((period) => (
                    <span key={period} className="block">
                      {period}
                    </span>
                  ))}
                </p>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed print:mt-1 print:space-y-0 print:leading-snug">
                {job.responsibilities.slice(0, MAX_RESPONSIBILITIES).map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="recruiter-projects" title="Selected projects">
        <ul className="grid gap-6 sm:grid-cols-2 print:grid-cols-2 print:gap-x-6 print:gap-y-3">
          {topProjects.map((project) => {
            const url = project.demoUrl || project.githubUrl;
            return (
              <li key={project.id} className="break-inside-avoid text-sm">
                <h3 className="text-base font-semibold">{project.title}</h3>
                {url && (
                  <p className="break-words">
                    <ResumeLink href={url}>{readableUrl(url)}</ResumeLink>
                  </p>
                )}
                <p className="mt-1 leading-relaxed print:leading-snug">{project.description}</p>
                <p className="mt-1 text-muted-foreground">
                  {project.tags.slice(0, MAX_PROJECT_TAGS).join(", ")}
                </p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="recruiter-skills" title="Skills">
        <dl className="space-y-3 text-sm print:space-y-1">
          {skillsCategories.map(({ name, skills }) => (
            <div key={name} className="break-inside-avoid sm:grid sm:grid-cols-[9rem_1fr] sm:gap-4 print:grid print:grid-cols-[8rem_1fr] print:gap-3">
              <dt className="font-semibold">{name}</dt>
              <dd className="leading-relaxed print:leading-snug">
                {skills
                  .slice(0, MAX_SKILLS)
                  .map((skill) => skill.name)
                  .join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="recruiter-education" title="Education">
        <ul className="space-y-3 text-sm print:space-y-1.5">
          {education.map((item) => (
            <li
              key={`${item.degree} ${item.field}`}
              className="flex break-inside-avoid flex-col gap-x-6 sm:flex-row sm:justify-between print:flex-row print:justify-between"
            >
              <div>
                <h3 className="font-semibold">
                  {item.degree}, {item.field}
                </h3>
                <p>{item.institution}</p>
              </div>
              <p className="shrink-0 text-muted-foreground">{item.period}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="recruiter-certifications" title="Certifications">
        <ul className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 print:grid-cols-2 print:gap-y-1.5">
          {certifications.map((cert) => (
            <li key={cert.title} className="break-inside-avoid">
              <ResumeLink href={cert.verifyUrl}>{cert.title}</ResumeLink>
              <p className="text-muted-foreground">
                {cert.organization}, {cert.date.split(", ").pop()}
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </article>
  </div>
);

export default RecruiterMode;

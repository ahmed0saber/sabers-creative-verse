import { BadgeCheck, ExternalLink } from 'lucide-react';
import certifications, { type Certification } from '@/data/certifications';
import { cn } from '@/lib/utils';
import { Carousel } from '@/components/ui/carousel';
import socialPlatforms from '@/data/social-platforms';

/**
 * Certifications as a wall of credentials: each card is styled like a
 * printed certificate, with the issuer as a monogram seal, a holographic
 * sheen on hover and a "verified" stamp, in one free-mode slider. The whole
 * card links to the issuer's verification page. Newest first.
 */

// Issuer monogram and seal color (no logo files needed).
const issuers: Record<string, { mark: string; color: string }> = {
  HackerRank: { mark: 'HR', color: '#1BA94C' },
  'Apollo GraphQL': { mark: 'AG', color: '#3F20BA' },
  'Redis University': { mark: 'R', color: '#DC382D' },
  LambdaTest: { mark: 'LT', color: '#0EA5B7' },
  Microsoft: { mark: 'MS', color: '#0078D4' },
  'EF SET': { mark: 'EF', color: '#E5397B' },
  'University of Alberta': { mark: 'UA', color: '#2E7D4F' },
};

const linkedIn = socialPlatforms.find((p) => p.name === 'LinkedIn')?.url ?? 'https://www.linkedin.com/in/ahmed0saber/';
const certificationsOnLinkedIn = `${linkedIn.replace(/\/$/, '')}/details/certifications/`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Dates are stored as "04 November, 2024".
const issuedAt = (cert: Certification) => Date.parse(`${cert.date.replace(',', '')} UTC`);
const shortDate = (time: number) => {
  const d = new Date(time);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const sorted = [...certifications].sort((a, b) => issuedAt(b) - issuedAt(a));
const issuerCount = new Set(certifications.map((c) => c.organization)).size;

const Seal = ({ organization }: { organization: string }) => {
  const issuer = issuers[organization] ?? { mark: organization.slice(0, 2).toUpperCase(), color: 'hsl(var(--primary))' };
  return (
    <span
      aria-hidden="true"
      className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold tracking-tight text-white shadow-md transition-transform duration-500 ease-out motion-safe:group-hover:rotate-[-8deg] motion-safe:group-hover:scale-105"
      style={{ backgroundColor: issuer.color }}
    >
      {/* Dashed inner ring, like an embossed seal. */}
      <span className="absolute inset-1 rounded-full border border-dashed border-white/60" />
      {issuer.mark}
    </span>
  );
};

const CredentialCard = ({ cert, latest }: { cert: Certification; latest: boolean }) => (
  <a
    href={cert.verifyUrl}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(
      'group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm',
      'transition-[transform,box-shadow,border-color] duration-300 hover:border-primary/40 hover:shadow-lg motion-safe:hover:-translate-y-1',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    )}
  >
    {/* Inner frame, like the border printed on a certificate. */}
    <span aria-hidden="true" className="pointer-events-none absolute inset-1.5 rounded-lg border border-border/70" />
    {/* Holographic sheen that sweeps across on hover. */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out group-hover:opacity-100 motion-safe:group-hover:translate-x-[300%] dark:via-white/10"
    />

    <div className="relative flex items-start justify-between gap-3">
      <Seal organization={cert.organization} />
      {latest && (
        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
          Latest
        </span>
      )}
    </div>

    <p className="relative mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
      {cert.organization}
    </p>
    <h3 className="relative mt-1.5 text-base font-bold leading-snug transition-colors group-hover:text-primary">
      {cert.title}
    </h3>

    <div className="relative mt-auto flex items-center justify-between gap-3 pt-5">
      <time dateTime={new Date(issuedAt(cert)).toISOString().slice(0, 10)} className="font-mono text-xs text-muted-foreground" title={cert.date}>
        {shortDate(issuedAt(cert))}
      </time>
      {/* "Verified" stamp. */}
      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-600/40 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 transition-transform duration-300 motion-safe:group-hover:-rotate-6 dark:border-emerald-400/40 dark:text-emerald-400">
        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Verify
        <ExternalLink className="h-3 w-3" aria-hidden="true" />
        <span className="sr-only">(opens the issuer&apos;s verification page in a new tab)</span>
      </span>
    </div>
  </a>
);

const CertificationsSection = () => {
  const stats = [
    { value: certifications.length, label: 'credentials' },
    { value: issuerCount, label: 'issuers' },
    { value: shortDate(issuedAt(sorted[0])), label: 'latest' },
  ];

  return (
    <section id="certifications" aria-labelledby="certifications-heading" className="py-20 bg-card/30">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Carousel
          label="Certifications"
          size="sm"
          header={
            <div>
              <h2 id="certifications-heading" className="text-3xl md:text-5xl font-bold mb-6">
                Certifications
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">
                A selection of my certifications, not all of them. If you want to see more of what I&apos;ve been
                learning, my{' '}
                <a
                  href={certificationsOnLinkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                >
                  LinkedIn
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>{' '}
                lists more (though still not everything).
              </p>
              <dl className="mt-6 inline-flex divide-x divide-border rounded-xl border border-border bg-card shadow-sm">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col-reverse px-4 py-2 sm:px-5">
                    <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                    <dd className="text-base font-bold tabular-nums leading-tight sm:text-lg">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          }
        >
          {sorted.map((cert, i) => (
            <CredentialCard key={cert.verifyUrl} cert={cert} latest={i === 0} />
          ))}
        </Carousel>
      </div>
    </section>
  );
};

export default CertificationsSection;

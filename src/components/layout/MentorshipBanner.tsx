/** Links to Mentoneers, where visitors can request a free mentorship session. */
const MentorshipBanner = ({ className }: { className?: string }) => (
  <aside aria-label="Mentorship" className={className}>
    <a
      href="https://mentoneers.vercel.app/en"
      target="_blank"
      rel="noopener noreferrer"
      className="block overflow-hidden rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <picture>
        {/* Each image has its own size, so the right space is reserved while it loads. */}
        <source media="(min-width: 640px)" srcSet="/images/banners/mentoneers-desktop.webp" width={1940} height={500} />
        <img
          src="/images/banners/mentoneers-mobile.webp"
          alt="Request a free 30-minute session with Ahmed Saber on Mentoneers: 1:1 mentorship, CV/resume review or project review"
          width={900}
          height={750}
          loading="lazy"
          decoding="async"
          className="h-auto w-full"
        />
      </picture>
    </a>
  </aside>
);

export default MentorshipBanner;

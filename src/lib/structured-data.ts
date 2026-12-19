import certifications from "@/data/certifications";
import education from "@/data/education";
import experience from "@/data/experience";
import socialPlatforms from "@/data/social-platforms";
import { faqs, lastUpdated, profile, seo, siteUrl } from "@/data/profile";

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

// Profiles that describe the same person, for entity disambiguation.
const sameAs = [
  ...socialPlatforms.filter((p) => !p.url.startsWith("mailto:")).map((p) => p.url),
  "https://dev.to/ahmed0saber",
  "https://ahmed0saber.medium.com",
];

const currentEmployer = experience.find((job) =>
  job.period.some((p) => p.includes("Present")),
);

const universities = education.filter((e) => e.degree.startsWith("Bachelor"));

export function buildStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: profile.name,
        givenName: profile.givenName,
        familyName: profile.familyName,
        alternateName: profile.handle,
        jobTitle: profile.jobTitle,
        description: `${profile.headline}. ${profile.openTo}`,
        url: `${siteUrl}/`,
        image: `${siteUrl}${profile.image}`,
        email: `mailto:${profile.email}`,
        address: {
          "@type": "PostalAddress",
          addressCountry: profile.countryCode,
        },
        nationality: { "@type": "Country", name: profile.country },
        ...(currentEmployer && {
          worksFor: { "@type": "Organization", name: currentEmployer.company },
        }),
        alumniOf: universities.map((u) => ({
          "@type": "CollegeOrUniversity",
          name: u.institution,
        })),
        knowsAbout: profile.knowsAbout,
        knowsLanguage: profile.languages,
        hasCredential: certifications.map((cert) => ({
          "@type": "EducationalOccupationalCredential",
          name: cert.title,
          credentialCategory: "certificate",
          recognizedBy: { "@type": "Organization", name: cert.organization },
          url: cert.verifyUrl,
        })),
        seeks: {
          "@type": "Demand",
          description: profile.openTo,
        },
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${siteUrl}/`,
        name: profile.name,
        description: seo.description,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#profilepage`,
        url: `${siteUrl}/`,
        name: seo.title,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
        dateModified: lastUpdated,
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        url: `${siteUrl}/`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };
}

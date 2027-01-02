import type { Project } from "@/types/Project";

const quranMailer: Project = {
  id: "7",
  title: "Quran Mailer",
  highlights: ["Open Source", "4 Languages"],
  description:
    "A free, open-source service that emails subscribers a Quran verse every day, with a website to read the Quran, its tafsir and translations, hadiths and an Islamic library.",
  details: `Quran Mailer sends its subscribers a verse from the Quran every day. They only need an email address, and can choose between four languages. The Arabic email carries the verse with its tafsir (explanation) and a hadith, while the English, French and Urdu emails carry the verse with its translation. No verse repeats until the whole list has been sent, and every daily message is kept in an archive on the website.

The website, in Arabic, is also a place to read. All 114 surahs open in a reader where tapping a verse shows its tafsir or translation beside it. There are two Arabic tafsirs, three translations, 3,582 explained hadiths with a search that ignores diacritics and letter variants, and a library of books, articles, audio, videos and sermons. This content comes through a partnership with IslamHouse.com and its projects QuranEnc.com and HadeethEnc.com, and it is shown exactly as published, with its source. The design is inspired by the Blue Quran, a manuscript written in gold on indigo parchment, so gold lettering is only used for the text of the Quran.

Behind it is a private dashboard to manage subscribers, follow the logs, message everyone or a chosen few, and back up the data. If the daily email fails for some languages, it can be sent again to only those.

I built it with Next.js and React, styled with plain CSS and no UI library. A daily Vercel cron job picks the verse and sends one email per language with Nodemailer, and MongoDB stores the subscribers, the logs and a record of each daily message. Signed links protect unsubscribing and language changes. Import scripts save the Quran and hadith texts as JSON in the repository, and a weekly GitHub Actions workflow checks the sources for new versions. Jest tests run on every pull request.`,
  tags: [
    "Next.js",
    "React.js",
    "MongoDB",
    "JavaScript",
    "Nodemailer",
    "Vercel Cron Jobs",
    "Jest",
    "GitHub Actions",
    "CSS Modules",
    "i18n & RTL",
    "Vercel",
  ],
  images: [
    "quran-mailer/01-overview.webp",
    "quran-mailer/02-daily-email.webp",
    "quran-mailer/03-languages.webp",
    "quran-mailer/04-quran-reader.webp",
    "quran-mailer/05-tafsir-and-translations.webp",
    "quran-mailer/06-hadith.webp",
    "quran-mailer/07-library.webp",
    "quran-mailer/08-archive.webp",
    "quran-mailer/09-admin-dashboard.webp",
    "quran-mailer/10-messages.webp",
    "quran-mailer/11-how-its-built.webp",
  ],
  demoUrl: "https://quran-mailer.vercel.app",
  githubUrl: "https://github.com/ahmed0saber/quran_mailer",
};

export default quranMailer;

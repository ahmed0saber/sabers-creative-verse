import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Figtree, JetBrains_Mono, Vazirmatn } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { profile, seo, siteUrl } from "@/data/profile";
import "@/index.css";
import "@/globals.css";

// The generated fallbacks are Arial, which has Arabic letters of its own and would
// win over Vazirmatn. globals.css has a Latin-only fallback for Figtree instead.
const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-figtree",
});

// Arabic text. Not preloaded, so pages without Arabic never download it.
const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-vazirmatn",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: seo.title,
    template: `%s | ${profile.name}`,
  },
  description: seo.description,
  keywords: seo.keywords,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    locale: "en_US",
    title: seo.title,
    description: seo.description,
    firstName: profile.givenName,
    lastName: profile.familyName,
    username: profile.handle,
    images: [
      {
        url: profile.ogImage,
        width: 1200,
        height: 630,
        alt: `${profile.name}, ${profile.jobTitle} based in ${profile.country}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
    images: [profile.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
};

// Runs before first paint so the page never flashes the wrong theme.
// Light is the default; dark only when the visitor chose it.
const themeScript = `(function () {
  try {
    if (localStorage.getItem('portfolio-theme') !== 'dark') {
      document.documentElement.classList.add('light');
    }
  } catch (e) {
    document.documentElement.classList.add('light');
  }
})();`;

// Microsoft Clarity, loaded only after the first user interaction (keeps Lighthouse happy).
const clarityProjectId = "zwmvvlvo6c";
const clarityScript = `(function () {
  var clarityLoaded = false;
  function loadClarity() {
    if (clarityLoaded) return;
    clarityLoaded = true;
    try {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
        t = l.createElement(r); t.async = 1;
        t.src = 'https://www.clarity.ms/tag/' + i;
        t.onerror = function () { };
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', ${JSON.stringify(clarityProjectId)});
    } catch (e) { }
  }
  ['scroll', 'mousemove', 'touchstart', 'click', 'keydown'].forEach(function (event) {
    window.addEventListener(event, loadClarity, { once: true, passive: true });
  });
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${vazirmatn.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <Navbar />
          <main className="transition-smooth">{children}</main>
        </ThemeProvider>
        <Script id="clarity-lazy" strategy="afterInteractive">
          {clarityScript}
        </Script>
      </body>
    </html>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import developerDetails from "@/data/developer-details";
import { Github, Linkedin, Youtube, Mail, ExternalLink, MapPin } from "lucide-react";
import { profile, yearsOfExperience } from "@/data/profile";
import { useTheme } from "@/contexts/ThemeContext";

const HeroSection = () => {
  const { theme } = useTheme();

  const socialLinks = [
    {
      icon: <Github className="h-5 w-5" />,
      href: "https://github.com/ahmed0saber",
      label: "GitHub",
      darkColor: "hover:text-violet-500",
      lightColor: "hover:text-[#1D2770]",
    },
    {
      icon: <Linkedin className="h-5 w-5" />,
      href: "https://linkedin.com/in/ahmed0saber",
      label: "LinkedIn",
      darkColor: "hover:text-emerald-500",
      lightColor: "hover:text-[#2837AA]",
    },
    {
      icon: <Youtube className="h-5 w-5" />,
      href: "https://youtube.com/@ahmed0saber",
      label: "YouTube",
      darkColor: "hover:text-red-500",
      lightColor: "hover:text-red-600",
    },
    {
      icon: <Mail className="h-5 w-5" />,
      href: "mailto:ahmed0saber33@gmail.com",
      label: "Email",
      darkColor: "hover:text-amber-500",
      lightColor: "hover:text-[#2837AA]",
    },
  ];

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const isLight = theme === "light";

  return (
    <section
      id="hero"
      style={{ minHeight: "calc(100svh - 90px)" }}
      className={`flex items-center relative overflow-hidden ${
        isLight ? "hero-gradient-light" : ""
      }`}
    >
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-subtle opacity-50"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-muted/5 rounded-full blur-3xl animate-float"></div>
      <div
        className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-muted/5 rounded-full blur-3xl animate-float"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 relative z-10">
        <div className="grid items-center gap-8 lg:gap-16 lg:grid-cols-[minmax(0,1fr)_auto]">
          {/* Portrait: above the text on small screens, its own column on desktop */}
          <div className="lg:order-2">
            <div className="relative w-fit">
              {/* Offset frame behind the photo (desktop only) */}
              <div
                aria-hidden="true"
                className={`hidden lg:block absolute inset-0 translate-x-5 translate-y-5 rounded-[2rem] border-2 ${
                  isLight ? "border-[#2837AA]/30" : "border-primary/30"
                }`}
              ></div>
              <img
                src={profile.image}
                alt={`${developerDetails.name}, ${developerDetails.title} based in ${profile.country}`}
                width={360}
                height={360}
                fetchPriority="high"
                decoding="async"
                className={`relative h-24 w-24 sm:h-32 sm:w-32 lg:h-[340px] lg:w-[340px] xl:h-[380px] xl:w-[380px] rounded-full lg:rounded-[2rem] object-cover border-4 shadow-md lg:shadow-xl ${
                  isLight ? "border-[#D2D8FE]" : "border-border"
                }`}
              />
              {/* Experience badge (desktop only) */}
              <div
                className={`hidden lg:flex absolute -bottom-6 -left-8 items-center gap-3 rounded-2xl border px-5 py-4 shadow-lg backdrop-blur ${
                  isLight
                    ? "bg-white/95 border-[#D2D8FE] text-[#1D2770]"
                    : "bg-card/90 border-border"
                }`}
              >
                <span className="text-3xl font-bold leading-none">{yearsOfExperience}+</span>
                <span className="text-sm leading-tight opacity-75">
                  years building
                  <br />
                  for the web
                </span>
              </div>
            </div>
          </div>

          {/* Text */}
          <div className="lg:order-1 max-w-2xl">
            <p
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm mb-5 sm:mb-6 ${
                isLight
                  ? "border-[#D2D8FE] bg-[#CDD2FF1A] text-[#1D2770]"
                  : "border-border bg-secondary/50 text-muted-foreground"
              }`}
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {developerDetails.location}
            </p>

            <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-bold tracking-tight mb-3 sm:mb-4">
              <span className="text-foreground">{developerDetails.name}</span>
            </h1>

            <h2 className="text-xl md:text-2xl opacity-85 font-semibold mb-4 sm:mb-6">
              {developerDetails.title}
            </h2>

            <p className="text-lg opacity-70 mb-8 sm:mb-10 leading-relaxed">
              {developerDetails.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 sm:mb-10">
              <Button
                size="lg"
                className={`transition-fast px-8 py-6 text-lg ${
                  isLight
                    ? "bg-[#1D2770] text-white border border-[#1E2770] hover:bg-[#162060] shadow-md"
                    : "shadow-md"
                }`}
                onClick={() => scrollTo("projects")}
              >
                View My Work
                <ExternalLink className="ml-2 h-5 w-5" />
              </Button>

              <Button
                variant={isLight ? "default" : "outline"}
                size="lg"
                className={`transition-fast px-8 py-6 text-lg ${
                  isLight
                    ? "bg-white text-[#1D2770] border-none shadow-[0_4px_20px_-4px_rgba(29,39,112,0.15)] hover:shadow-[0_6px_24px_-4px_rgba(29,39,112,0.25)] hover:bg-white"
                    : ""
                }`}
                onClick={() => scrollTo("connect")}
              >
                Get In Touch
              </Button>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 border rounded-full transition-fast group ${
                    isLight
                      ? `border-[#D2D8FE] bg-[#CDD2FF1A] text-[#2837AA] ${link.lightColor}`
                      : `bg-secondary/50 border-border ${link.darkColor}`
                  }`}
                  aria-label={link.label}
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

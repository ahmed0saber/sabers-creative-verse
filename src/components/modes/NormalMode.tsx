"use client";

import HeroSection from "./normal/HeroSection";
import QuickFactsSection from "./normal/QuickFactsSection";
import MentorshipBanner from "./normal/MentorshipBanner";
import ModesSection from "./normal/ModesSection";
import FAQSection from "./normal/FAQSection";
import JourneySection from "./normal/JourneySection";
import SkillsSection from "./normal/SkillsSection";
import ExperienceSection from "./normal/ExperienceSection";
import EducationSection from "./normal/EducationSection";
import CertificationsSection from "./normal/CertificationsSection";
import ProjectsSection from "./normal/ProjectsSection";
import GamesSection from "./normal/GamesSection";
import YouTubeSection from "./normal/YouTubeSection";
import ArticlesSection from "./normal/ArticlesSection";
import ConnectSection from "./normal/ConnectSection";
import FloatingNavigation from "./normal/components/FloatingNavigation";
import Footer from "../layout/Footer";
import OpenSourceSection from "./normal/OpenSourceSection";
import BuildYourOwnXSection from "./normal/BuildYourOwnX";
import BooksSection from "./normal/BooksSection";

const NormalMode = () => {
  return (
    <>
      <div className="pt-[90px]">
        <HeroSection />
        <QuickFactsSection />
        <MentorshipBanner />
        <ModesSection />
        <ExperienceSection />
        <EducationSection />
        <SkillsSection />
        <CertificationsSection />
        <ProjectsSection />
        <OpenSourceSection />
        <BuildYourOwnXSection />
        <BooksSection />
        <GamesSection />
        <JourneySection />
        <YouTubeSection />
        <ArticlesSection />
        <FAQSection />
        <ConnectSection />
        <Footer />
      </div>
      <FloatingNavigation />
    </>
  );
};

export default NormalMode;

import React from "react";
import PremiumHeader from "../components/Navigation/PremiumHeader";
import PremiumFooter from "../components/Navigation/PremiumFooter";
import HeroSection from "../components/Home/HeroSection";
import LegacySection from "../components/Home/LegacySection";
import AchievementsSection from "../components/Home/AchievementsSection";
import AcademicExcellence from "../components/Home/AcademicExcellence";
import FacilitiesSection from "../components/Home/FacilitiesSection";
import CampusLifeSection from "../components/Home/CampusLifeSection";
import AdmissionsSection from "../components/Home/AdmissionsSection";
import TestimonialsSection from "../components/Home/TestimonialsSection";

export default function Home() {
  return (
    <>
      <PremiumHeader />
      <main style={{ minHeight: "100vh", position: "relative" }}>
        <HeroSection />
        <LegacySection />
        <AchievementsSection />
        <AcademicExcellence />
        <FacilitiesSection />
        <CampusLifeSection />
        <AdmissionsSection />
        <TestimonialsSection />
      </main>
      <PremiumFooter />
    </>
  );
}

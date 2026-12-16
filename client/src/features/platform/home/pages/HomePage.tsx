import { lazy, Suspense } from "react";
import { PageSEO } from "@/components/seo";
import { seoConfig } from "@/config/seo";
import { HeroSection } from "../sections/HeroSection";
import { BusinessValueSection } from "../sections/BusinessValueSection";
import { PlatformIntroSection } from "../sections/PlatformIntroSection";
import { FaqSchema } from "../components/FaqSchema";

const HomeRest = lazy(() => import("./HomeRest"));

function HomePage() {
  return (
    <>
      <PageSEO {...seoConfig.pages.home} />
      <HeroSection />
      <BusinessValueSection />
      <PlatformIntroSection />
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <HomeRest />
      </Suspense>
      <FaqSchema />
    </>
  );
}

export default HomePage;

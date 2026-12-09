import { PageSEO } from "@/components/seo";
import { seoConfig } from "@/config/seo";
import { PricingHero } from "../components/PricingHero";
import { PricingPlans } from "../components/PricingPlans";
import { FeatureComparison } from "../components/FeatureComparison";
import { PricingFAQ } from "../components/PricingFAQ";

export function PricingPage() {
  return (
    <>
      <PageSEO {...seoConfig.pages.pricing} />

      <PricingHero />

      <PricingPlans />

      <FeatureComparison />

      <PricingFAQ />
    </>
  );
}

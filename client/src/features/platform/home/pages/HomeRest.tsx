import { EcosystemSection } from "../sections/EcosystemSection";
import { CoffeeShowcaseSection } from "../sections/CoffeeShowcaseSection";
import { BusinessModelsSection } from "../sections/BusinessModelsSection";
import { WorkflowSection } from "../sections/WorkflowSection";
import { OrderLifecycleSection } from "../sections/OrderLifecycleSection";
import { FeatureShowcaseSection } from "../sections/FeatureShowcaseSection";
import { QrOrderingSection } from "../sections/QrOrderingSection";
import { MultiBranchSection } from "../sections/MultiBranchSection";
import { MultiDeviceSection } from "../sections/MultiDeviceSection";
import { HardwareSection } from "../sections/HardwareSection";
import { AiSection } from "../sections/AiSection";
import { ProductDemoSection } from "../sections/ProductDemoSection";
import { SecuritySection } from "../sections/SecuritySection";
import { PricingSection } from "../sections/PricingSection";
import { UseCasesSection } from "../sections/UseCasesSection";
import { OnboardingSection } from "../sections/OnboardingSection";
import { SupportSection, ResourcesSection } from "../sections/SupportResourcesSection";
import { FaqSection } from "../sections/FaqSection";
import { FinalCtaSection } from "../sections/FinalCtaSection";

export default function HomeRest() {
  return (
    <>
      <EcosystemSection />
      <CoffeeShowcaseSection />
      <BusinessModelsSection />
      <WorkflowSection />
      <OrderLifecycleSection />
      <FeatureShowcaseSection />
      <QrOrderingSection />
      <MultiBranchSection />
      <MultiDeviceSection />
      <HardwareSection />
      <AiSection />
      <ProductDemoSection />
      <UseCasesSection />
      <SecuritySection />
      <PricingSection />
      <OnboardingSection />
      <SupportSection />
      <ResourcesSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}

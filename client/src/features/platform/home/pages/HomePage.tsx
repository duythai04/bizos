import { Container, SectionHeading } from "@/components/common";
import { siteConfig } from "@/config/site";
import { HeroSection } from "../components/HeroSection";
import { ProductsSection } from "../components/ProductsSection";
import { FeaturesSection } from "../components/FeaturesSection";
import { BusinessSolutionsSection } from "../components/BusinessSolutionsSection";
import { PageSEO } from "@/components/seo";
import { seoConfig } from "@/config/seo";

function HomePage() {
  return (
    <>
      <PageSEO {...seoConfig.pages.home} />
      
      <HeroSection />

      <ProductsSection />

      <FeaturesSection />

      <BusinessSolutionsSection />

      <section
        id="about"
        className="scroll-mt-24 border-t bg-muted py-20 lg:py-28"
      >
        <Container>
          <SectionHeading
            eyebrow="Về BizOS"
            title={siteConfig.slogan}
            description={siteConfig.description}
          />
        </Container>
      </section>
    </>
  );
}

export default HomePage;

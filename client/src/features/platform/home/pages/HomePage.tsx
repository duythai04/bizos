import { Container, SectionHeading } from "@/components/common";
import { siteConfig } from "@/config/site";
import { HeroSection } from "../components/HeroSection";
import { ProductsSection } from "../components/ProductsSection";
import { FeaturesSection } from "../components/FeaturesSection";

function HomePage() {
  return (
    <>
      <HeroSection />

      <ProductsSection />

      <FeaturesSection />

      <section id="about" className="scroll-mt-24 py-20 lg:py-28">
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

import { getProductBySlug } from "@/config/products";
import { NotFoundPage } from "@/features/platform/error";
import { ProductHero } from "../components/ProductHero";
import { ProductBenefits } from "../components/ProductBenefits";
import { ProductFeatures } from "../components/ProductFeatures";
import { ProductWorkflow } from "../components/ProductWorkflow";
import { ProductCTA } from "../components/ProductCTA";
import { PageSEO } from "@/components/seo";
import { seoConfig } from "@/config/seo";

export function CoffeeProductPage() {
  const product = getProductBySlug("coffee");

  if (!product) {
    return <NotFoundPage />;
  }

  return (
    <>
      <PageSEO {...seoConfig.pages.coffee} />

      <ProductHero />

      <ProductBenefits />

      <ProductFeatures features={product.features} />

      <ProductWorkflow />

      <ProductCTA />
    </>
  );
}

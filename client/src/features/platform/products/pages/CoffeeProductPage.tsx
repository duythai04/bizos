import { getProductBySlug } from "@/config/products";
import { NotFoundPage } from "@/features/platform/error";
import { ProductHero } from "../components/ProductHero";
import { ProductBenefits } from "../components/ProductBenefits";
import { ProductFeatures } from "../components/ProductFeatures";
import { ProductWorkflow } from "../components/ProductWorkflow";
import { ProductCTA } from "../components/ProductCTA";

export function CoffeeProductPage() {
  const product = getProductBySlug("coffee");

  if (!product) {
    return <NotFoundPage />;
  }

  return (
    <>
      <ProductHero />

      <ProductBenefits />

      <ProductFeatures features={product.features} />

      <ProductWorkflow />

      <ProductCTA />
    </>
  );
}

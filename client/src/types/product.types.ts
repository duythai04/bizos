export type ProductStatus = "available" | "coming-soon";

export type ProductCategory =
  | "food-and-beverage"
  | "healthcare"
  | "beauty"
  | "retail"
  | "entertainment";

export interface ProductFeature {
  id: string;
  title: string;
  description: string;
}

export interface PlatformProduct {
  id: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  shortDescription: string;
  category: ProductCategory;
  status: ProductStatus;
  features: readonly ProductFeature[];
}

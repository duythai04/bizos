import {
  ShoppingCart,
  Coffee,
  Armchair,
  Package,
  Users,
  HeartHandshake,
  Store,
  ChartNoAxesCombined,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ProductFeature } from "@/types/product.types";
import { Container, SectionHeading } from "@/components/common";

interface ProductFeaturesProps {
  features: readonly ProductFeature[];
}

const featureIcons: Record<string, LucideIcon> = {
  pos: ShoppingCart,
  menu: Coffee,
  table: Armchair,
  inventory: Package,
  employee: Users,
  customer: HeartHandshake,
  branch: Store,
  report: ChartNoAxesCombined,
};

export function ProductFeatures({ features }: ProductFeaturesProps) {
  return (
    <section
      id="product-features"
      className="scroll-mt-24 bg-muted py-20 lg:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Tính năng BizCoffee"
          title="Một hệ thống quản lý toàn diện"
          description="Khám phá các phân hệ đang được phát triển dành riêng cho hoạt động kinh doanh quán cà phê."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = featureIcons[feature.id] ?? Layers;

            return (
              <article
                key={feature.id}
                className="group rounded-2xl border bg-card p-6 transition-shadow hover:shadow-lg"
              >
                <div className="mb-6 flex size-14 items-center justify-center rounded-xl bg-brand-light text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                  <Icon className="size-7" />
                </div>

                <h3 className="mb-3 text-lg font-semibold">{feature.title}</h3>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

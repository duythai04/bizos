import { ArrowRight, Coffee, Check } from "lucide-react";
import { Container, SectionHeading } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { products } from "@/config/products";

import { Link } from "react-router-dom";
import { paths } from "@/routes/paths";

export function ProductsSection() {
  return (
    <section id="products" className="scroll-mt-24 py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Sản phẩm của chúng tôi"
          title="Giải pháp dành cho doanh nghiệp"
          description="BizOS bắt đầu với giải pháp quản lý quán cà phê, hướng đến đơn giản hóa toàn bộ quy trình vận hành."
        />

        <div className="mx-auto mt-12 max-w-4xl space-y-8">
          {products.map((product) => (
            <article
              key={product.id}
              className="grid gap-8 rounded-3xl border bg-white p-6 shadow-sm sm:p-10 md:grid-cols-2"
            >
              <div className="flex flex-col items-start justify-center space-y-5">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-brand-light text-brand">
                  <Coffee className="size-8" />
                </div>

                <Badge variant="secondary">
                  {product.status === "available"
                    ? "Đã ra mắt"
                    : "Đang phát triển"}
                </Badge>

                <h3 className="text-3xl font-bold">{product.name}</h3>

                <p className="leading-relaxed text-muted-foreground">
                  {product.description}
                </p>

                <Button asChild>
                  <Link to={paths.products.coffee}>
                    Tìm hiểu BizCoffee
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>

              <div className="space-y-4 rounded-2xl bg-muted p-6">
                <h4 className="font-semibold">Các chức năng dự kiến</h4>

                {product.features.map((feature) => (
                  <div key={feature.id} className="flex items-center gap-3">
                    <Check className="size-5 shrink-0 text-brand" />

                    <span className="text-sm">{feature.title}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

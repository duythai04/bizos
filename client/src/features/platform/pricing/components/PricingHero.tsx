import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/common";

export function PricingHero() {
  return (
    <section className="bg-linear-to-b from-emerald-50 to-white pb-12 pt-20 lg:pt-28">
      <Container>
        <div className="mx-auto max-w-4xl space-y-6 text-center">
          <Badge className="rounded-full bg-brand-light px-4 py-2 text-brand">
            Gói dịch vụ BizCoffee
          </Badge>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Giải pháp phù hợp với
            <span className="mt-2 block text-brand">mọi quy mô kinh doanh</span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Lựa chọn gói dịch vụ phù hợp với nhu cầu vận hành và định hướng phát
            triển cửa hàng của bạn.
          </p>

          <p className="text-sm text-muted-foreground">
            Bảng giá dự kiến. Sản phẩm đang được phát triển.
          </p>
        </div>
      </Container>
    </section>
  );
}

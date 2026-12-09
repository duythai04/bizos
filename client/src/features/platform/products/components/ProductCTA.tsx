import { Link } from "react-router-dom";
import { ArrowRight, Coffee } from "lucide-react";
import { Container } from "@/components/common";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";

export function ProductCTA() {
  return (
    <section className="pb-20 lg:pb-28">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-emerald-950 px-6 py-16 text-center text-white sm:px-12 lg:py-20">
          <div className="absolute -right-24 -top-24 size-72 rounded-full bg-emerald-500/10" />

          <div className="absolute -bottom-32 -left-20 size-80 rounded-full bg-emerald-500/10" />

          <div className="relative mx-auto max-w-3xl space-y-6">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-white/10">
              <Coffee className="size-8" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Cùng BizCoffee xây dựng tương lai cho cửa hàng của bạn
            </h2>

            <p className="leading-relaxed text-emerald-100">
              BizCoffee đang được phát triển với mục tiêu mang đến giải pháp
              quản lý phù hợp cho các quán cà phê và chuỗi cửa hàng tại Việt
              Nam.
            </p>

            <Button
              asChild
              size="lg"
              className="h-12 bg-white px-6 text-emerald-950 hover:bg-emerald-50"
            >
              <Link to={paths.pricing}>
                Khám phá các gói dịch vụ
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}

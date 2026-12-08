import {
  ArrowRight,
  Coffee,
  Monitor,
  Smartphone,
  Store,
  CheckCircle2,
} from "lucide-react";
import { Container } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ProductHero() {
  return (
    <section className="overflow-hidden bg-linear-to-b from-emerald-50 to-white py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div className="space-y-7">
            <Badge className="rounded-full bg-brand-light px-4 py-2 text-brand">
              <Coffee className="mr-2 size-4" />
              BizCoffee
            </Badge>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl xl:text-6xl">
              Quản lý quán cà phê
              <span className="block text-brand">đơn giản hơn mỗi ngày.</span>
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
              Giải pháp quản lý toàn diện dành cho quán cà phê, trà sữa và chuỗi
              cửa hàng đồ uống. Tập trung mọi hoạt động kinh doanh trên một nền
              tảng duy nhất.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="h-12 px-6">
                <a href="#product-features">
                  Khám phá tính năng
                  <ArrowRight className="ml-2 size-4" />
                </a>
              </Button>

              <Button asChild variant="outline" size="lg" className="h-12 px-6">
                <a href="#product-workflow">Cách hoạt động</a>
              </Button>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-3 pt-3">
              {[
                "Quản lý tập trung",
                "Định hướng đa thiết bị",
                "Hỗ trợ đa chi nhánh",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <CheckCircle2 className="size-4 text-brand" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-10 rounded-full bg-emerald-200/30 blur-3xl" />

            <div className="relative space-y-6 rounded-3xl border bg-white p-8 shadow-xl shadow-emerald-950/5">
              <div className="flex items-center gap-4">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-brand text-white">
                  <Coffee className="size-8" />
                </div>

                <div>
                  <h2 className="text-2xl font-bold">BizCoffee</h2>

                  <p className="text-sm text-muted-foreground">
                    Coffee Management System
                  </p>
                </div>
              </div>

              {[
                {
                  icon: Monitor,
                  title: "Quản lý tại cửa hàng",
                  description: "Bán hàng, gọi món và thanh toán",
                },
                {
                  icon: Smartphone,
                  title: "Theo dõi hoạt động",
                  description: "Quản lý trên nhiều thiết bị",
                },
                {
                  icon: Store,
                  title: "Mở rộng kinh doanh",
                  description: "Quản lý nhiều chi nhánh tập trung",
                },
              ].map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="flex items-center gap-4 rounded-xl border bg-muted p-5"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                    <Icon className="size-6" />
                  </div>

                  <div>
                    <h3 className="font-semibold">{title}</h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </div>
              ))}

              <div className="rounded-xl bg-brand-light p-4 text-center text-sm font-medium text-brand">
                Sản phẩm đang được phát triển
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

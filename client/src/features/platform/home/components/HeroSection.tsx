import {
  ArrowRight,
  Coffee,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  Store,
} from "lucide-react";
import { Container } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { Link } from "react-router-dom";
import { paths } from "@/routes/paths";

const modules = [
  { name: "Tổng quan", icon: LayoutDashboard },
  { name: "Bán hàng", icon: ShoppingCart },
  { name: "Kho hàng", icon: Package },
  { name: "Nhân viên", icon: Users },
  { name: "Báo cáo", icon: ChartNoAxesCombined },
  { name: "Chi nhánh", icon: Store },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-emerald-50/70 to-white py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div className="space-y-7">
            <Badge className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-emerald-800">
              Nền tảng quản lý doanh nghiệp
            </Badge>

            <h1 className="text-4xl leading-[1.2] font-extrabold tracking-tight sm:text-5xl xl:text-6xl">
              Vận hành thông minh,
              <span className="block text-brand">phát triển bền vững.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Đơn giản hóa hoạt động kinh doanh với BizOS. Quản lý bán hàng,
              nhân viên, kho hàng và báo cáo trên một nền tảng tập trung.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="h-12 px-6">
                <Link to={paths.products.coffee}>
                  Khám phá BizCoffee
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg" className="h-12 px-6">
                <a href="#features">Tìm hiểu tính năng</a>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-8 rounded-full bg-emerald-200/30 blur-3xl" />

            <div className="relative rounded-3xl border bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-8">
              <div className="mb-8 flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-brand text-white">
                  <Coffee className="size-7" />
                </div>

                <div>
                  <h2 className="text-xl font-bold">BizCoffee</h2>

                  <p className="text-sm text-muted-foreground">
                    Các phân hệ dự kiến
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {modules.map(({ name, icon: Icon }) => (
                  <div
                    key={name}
                    className="space-y-4 rounded-xl border bg-slate-50 p-4 sm:p-5"
                  >
                    <div className="flex size-10 items-center justify-center rounded-lg bg-white text-brand shadow-sm">
                      <Icon className="size-5" />
                    </div>

                    <p className="text-sm font-semibold">{name}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl bg-brand-light p-4 text-center text-sm font-medium text-brand">
                Một nền tảng cho hoạt động kinh doanh của bạn
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

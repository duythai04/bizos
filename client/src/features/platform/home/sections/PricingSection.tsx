import { Link } from "react-router-dom";
import { Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { paths } from "@/routes/paths";
import { planFeatures, subscriptionPlans, hasPlanFeature } from "@/config/plans";
import { formatCurrency } from "@/utils/currency";
import { LandingHeading } from "../components/LandingHeading";

const planAudiences: Record<string, string> = {
  starter: "Cửa hàng nhỏ",
  professional: "Cửa hàng đang phát triển",
  business: "Doanh nghiệp nhiều chi nhánh",
};

export function PricingSection() {
  return (
    <section id="bang-gia" aria-labelledby="pricing-title" className="section-landing bg-gradient-to-b from-brand-light/50 to-white">
      <div className="container-page">
        <LandingHeading
          id="pricing-title"
          eyebrow="Bảng giá dự kiến"
          title="Gói dịch vụ rõ ràng, theo quy mô cửa hàng"
          lead="Chọn gói phù hợp hôm nay và nâng cấp khi cửa hàng phát triển."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {subscriptionPlans.map((p) => {
            const included = planFeatures.filter((f) => hasPlanFeature(p, f.code));
            return (
              <article
                key={p.id}
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-white p-7",
                  p.recommended ? "border-brand shadow-xl shadow-brand/10 ring-1 ring-brand" : "border-border",
                )}
              >
                {p.recommended && (
                  <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                    Phù hợp nhất cho quán đang phát triển
                  </span>
                )}
                <h3 className="text-xl font-bold text-foreground">{p.name}</h3>
                <p className="text-sm font-medium text-brand">{planAudiences[p.code] ?? p.description}</p>
                <p className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight text-foreground">
                    {formatCurrency(p.price.monthly).replace(/\s?₫$/, "")}
                  </span>
                  <span className="text-sm text-slate-600">VNĐ/tháng</span>
                </p>
                <p className="mt-3 text-[15px] text-slate-600">{p.description}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  <li className="flex items-start gap-2 text-[15px] text-foreground">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-accent" aria-hidden="true" />
                    Tối đa {p.limits.maxBranches} chi nhánh · {p.limits.maxEmployees} nhân viên
                  </li>
                  {included.map((f) => (
                    <li key={f.code} className="flex items-start gap-2 text-[15px] text-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand-accent" aria-hidden="true" />
                      {f.name}
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-8 h-11 w-full text-sm font-semibold"
                  variant={p.recommended ? "default" : "outline"}
                  asChild
                >
                  <Link to={paths.auth.register}>Tạo tài khoản</Link>
                </Button>
              </article>
            );
          })}
        </div>
        <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-slate-600">
          <Info className="size-4 shrink-0 text-amber-600" aria-hidden="true" />
          Bảng giá dự kiến, có thể thay đổi trước khi BizOS phát hành chính thức. Hiện chưa mở thanh toán.
        </p>
        <p className="mt-4 text-center">
          <Link to={paths.pricing} className="text-sm font-semibold text-brand hover:underline">
            Xem bảng so sánh tính năng chi tiết →
          </Link>
        </p>
      </div>
    </section>
  );
}

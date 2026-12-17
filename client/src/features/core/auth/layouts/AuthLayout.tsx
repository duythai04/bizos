import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";

import { BrandLogo } from "@/components/brand";
import { paths } from "@/routes/paths";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-emerald-950 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <img
          src="/images/landing/hero/hero-cafe.webp"
          alt=""
          className="absolute inset-0 size-full object-cover opacity-25"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 to-emerald-900/50" />

        <div className="relative z-10">
          <Link to={paths.home}>
            <BrandLogo size="lg" inverted />
          </Link>
        </div>

        <div className="relative z-10 max-w-xl space-y-8 text-white">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
            <ShieldCheck className="size-4" />
            Nền tảng quản lý doanh nghiệp
          </span>

          <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
            Quản lý thông minh.
            <br />
            <span className="text-emerald-300">Phát triển bền vững.</span>
          </h1>

          <p className="text-lg leading-relaxed text-emerald-100/80">
            BizOS hướng đến việc đơn giản hóa vận hành, quản lý doanh nghiệp và
            nâng cao hiệu quả kinh doanh trên một nền tảng thống nhất.
          </p>

          <div className="space-y-4">
            {[
              "Quản lý hoạt động kinh doanh tập trung",
              "Hỗ trợ nhiều mô hình doanh nghiệp",
              "Trải nghiệm đơn giản và hiện đại",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 shrink-0 text-emerald-300" />
                <span className="text-sm text-emerald-50">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-sm text-emerald-100/60">
          © {new Date().getFullYear()} BizOS. All rights reserved.
        </div>
      </section>

      <section className="flex min-h-screen flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link
            to={paths.home}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-brand"
          >
            <ArrowLeft className="size-4" />
            Trang chủ
          </Link>

          <Link to={paths.home} className="lg:hidden">
            <BrandLogo size="sm" />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-md space-y-8">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tight">{title}</h2>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>

            {children}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          BizOS — Business Operating System
        </p>
      </section>
    </main>
  );
}

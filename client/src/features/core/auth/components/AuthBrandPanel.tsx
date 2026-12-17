import { CheckCircle2, Layers3 } from "lucide-react";

import { Link } from "react-router-dom";

import { BrandLogo } from "@/components/brand";
import { paths } from "@/routes/paths";

const benefits = [
  "Một tài khoản cho hệ sinh thái BizOS",
  "Quản lý hoạt động kinh doanh tập trung",
  "Định hướng mở rộng cùng doanh nghiệp",
];

export function AuthBrandPanel() {
  return (
    <aside
      className="relative hidden min-h-full flex-col
        justify-between overflow-hidden bg-emerald-950
        p-10 text-white lg:flex xl:p-14"
    >
      <img
        src="/images/landing/hero/hero-cafe.webp"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full
          object-cover opacity-25"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br
          from-emerald-950/95 via-emerald-950/75
          to-emerald-900/50"
      />

      <div className="relative z-10">
        <Link
          to={paths.home}
          aria-label="BizOS - Trang chủ"
          className="inline-flex rounded-lg
            focus-visible:outline-2
            focus-visible:outline-white"
        >
          <BrandLogo size="lg" inverted />
        </Link>
      </div>

      <div className="relative z-10 max-w-xl py-16">
        <div
          className="mb-8 inline-flex items-center gap-2
            rounded-full border border-white/20
            bg-white/10 px-4 py-2 text-sm"
        >
          <Layers3 className="size-4" aria-hidden="true" />
          Nền tảng quản lý doanh nghiệp
        </div>

        <h2
          className="text-4xl font-bold leading-tight
            tracking-tight xl:text-5xl"
        >
          Quản lý thông minh.
          <span className="mt-2 block text-emerald-300">
            Phát triển bền vững.
          </span>
        </h2>

        <p
          className="mt-6 max-w-lg text-base
            leading-relaxed text-emerald-100/80"
        >
          BizOS hướng đến xây dựng một hệ sinh thái quản lý kinh doanh thống
          nhất, giúp doanh nghiệp đơn giản hóa vận hành và phát triển trong dài
          hạn.
        </p>

        <ul className="mt-10 space-y-5">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex items-center gap-3">
              <CheckCircle2
                className="size-5 shrink-0
                  text-emerald-300"
                aria-hidden="true"
              />

              <span className="text-sm text-emerald-50">{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="relative z-10 border-t
          border-white/15 pt-6 text-sm
          text-emerald-100/70"
      >
        Một nền tảng – Mọi hoạt động kinh doanh.
      </div>
    </aside>
  );
}

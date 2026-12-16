import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { Button } from "@/components/ui/button";
import { ecosystemProducts as products } from "../data/products";

const roadmapTint: Record<string, string> = {
  retail: "from-sky-100 to-sky-50 text-sky-700",
  clinic: "from-teal-100 to-cyan-50 text-teal-700",
};

export function EcosystemSection() {
  const [coffee, ...others] = products;
  return (
    <section id="he-sinh-thai" aria-labelledby="eco-title" className="section-landing bg-muted">
      <div className="container-page">
        <SectionHeading
          id="eco-title"
          eyebrow="Hệ sinh thái sản phẩm"
          title="Giải pháp chuyên biệt cho từng ngành, chung một nền tảng"
          lead="BizCoffee là sản phẩm đầu tiên. Các giải pháp tiếp theo sẽ kế thừa nền tảng tài khoản, phân quyền và báo cáo của BizOS."
        />

        <Reveal className="mt-12 grid overflow-hidden rounded-3xl bg-coffee-dark text-white lg:grid-cols-2">
          <div className="relative min-h-64">
            <img src={coffee.image} alt={coffee.imageAlt} loading="lazy" width={1344} height={756} className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-coffee-dark/80 max-lg:bg-gradient-to-t" />
          </div>
          <div className="relative p-8 md:p-10">
            <span className="rounded-full bg-emerald-400 px-2.5 py-1 text-xs font-semibold text-emerald-950">Sản phẩm trọng tâm · Đang phát triển</span>
            <h3 className="mt-4 text-3xl font-bold text-white">{coffee.name}</h3>
            <p className="mt-2 text-white/80">{coffee.short}.</p>
            <p className="mt-5 text-sm font-semibold text-emerald-300">Dành cho</p>
            <p className="text-white/85">{coffee.audience}</p>
            <ul className="mt-5 grid grid-cols-2 gap-2 text-sm">
              {coffee.modules.map((m) => (
                <li key={m} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-emerald-300" aria-hidden="true" /> {m}
                </li>
              ))}
            </ul>
            <Button variant="secondary" className="mt-7 h-11 bg-white px-5 font-semibold text-brand-hover hover:bg-brand-light" asChild>
              <Link to={coffee.href!}>
                Khám phá BizCoffee <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {others.map((p, i) => (
            <Reveal key={p.id} delay={i * 60} className="group overflow-hidden rounded-2xl border border-border bg-white">
              <div className="relative aspect-[16/10] overflow-hidden">
                {p.image ? (
                  <img src={p.image} alt={p.imageAlt} loading="lazy" width={900} height={506} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div role="img" aria-label={p.imageAlt} className={`grid size-full place-items-center bg-gradient-to-br ${roadmapTint[p.id]}`}>
                    <div className="grid grid-cols-3 gap-2 opacity-90">
                      {Array.from({ length: 6 }).map((_, k) => (
                        <span key={k} className="grid size-8 place-items-center rounded-lg bg-white/70">
                          {k === 4 ? <p.icon className="size-4" /> : <i className="h-1.5 w-4 rounded bg-current opacity-30" />}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-slate-700">Trong lộ trình</span>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <p.icon className="size-4 text-brand" aria-hidden="true" />
                  <h3 className="font-semibold">{p.name}</h3>
                </div>
                <p className="mt-1.5 text-sm">{p.audience}</p>
                <p className="mt-3 text-xs text-slate-500">{p.modules.join(" · ")}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

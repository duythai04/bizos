import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { businessModels } from "../data/businessModels";

export function BusinessModelsSection() {
  const trackRef = useRef<HTMLUListElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector("li");
    track.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 20), behavior: "smooth" });
  };

  return (
    <section id="mo-hinh" aria-labelledby="models-title" className="section-landing">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="models-title"
            align="left"
            eyebrow="Mô hình kinh doanh"
            title="Phù hợp với nhiều mô hình quán đồ uống"
            lead="Mỗi mô hình có nhịp vận hành khác nhau. BizCoffee hướng tới cấu hình linh hoạt theo đúng cách quán bạn phục vụ khách."
          />
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => scrollBy(-1)} aria-label="Xem mô hình trước" className="grid size-11 place-items-center rounded-full border border-border bg-white text-foreground hover:border-brand hover:text-brand">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => scrollBy(1)} aria-label="Xem mô hình tiếp theo" className="grid size-11 place-items-center rounded-full border border-border bg-white text-foreground hover:border-brand hover:text-brand">
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>
      <ul
        ref={trackRef}
        aria-label="Danh sách mô hình kinh doanh"
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
      >
        {businessModels.map((m, i) => (
          <li key={m.name} className="group w-[82%] shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-white sm:w-[46%] lg:w-[31%] xl:w-[23.5%]">
            <div className="relative aspect-[4/3] overflow-hidden">
              <img src={m.image} alt={m.alt} loading="lazy" width={800} height={450} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute top-3 left-3 grid size-8 place-items-center rounded-full bg-white/95 text-sm font-bold text-coffee">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-semibold">{m.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{m.desc}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {m.features.map((f) => (
                  <li key={f} className="rounded-md bg-brand-light px-2 py-1 text-xs font-medium text-brand-dark">{f}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

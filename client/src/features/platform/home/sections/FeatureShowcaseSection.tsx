import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { Reveal } from "@/components/common/Reveal";
import { cn } from "@/lib/utils";
import { featureDetails, type FeatureScreen } from "../data/features";
import { BrowserFrame, TabletFrame, PosFrame, MonitorFrame } from "../components/mockups/DeviceFrames";
import { AreaChart, BarChart, BarDisplayScreen, CustomerScreen, FloorPlanScreen, InventoryScreen, MenuScreen, PosScreen, StaffScreen } from "../components/mockups/Screens";

function ReportScreen() {
  return (
    <div className="bg-white p-3 text-[10px]">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-foreground">Báo cáo tháng (minh họa)</p>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">Tháng này</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {[["Doanh thu", "248,6 tr"], ["Chi phí", "151,2 tr"], ["Lợi nhuận", "97,4 tr"]].map(([l, v]) => (
          <div key={l} className="rounded-md bg-slate-50 p-1.5"><p className="text-[8.5px] text-slate-500">{l}</p><p className="font-bold text-foreground">{v}</p></div>
        ))}
      </div>
      <div className="mt-2 h-20"><AreaChart values={[40, 52, 48, 61, 58, 70, 66, 78, 74, 85, 80, 92]} /></div>
      <p className="mt-1 text-[9px] font-semibold text-foreground">Khung giờ đông khách</p>
      <div className="mt-1 h-10"><BarChart values={[3, 8, 6, 4, 5, 9, 7, 4]} highlight={5} /></div>
    </div>
  );
}

function Device({ screen }: { screen: FeatureScreen }) {
  switch (screen) {
    case "pos": return <PosFrame className="mx-auto max-w-lg"><PosScreen /></PosFrame>;
    case "floor": return <TabletFrame className="mx-auto max-w-lg"><FloorPlanScreen /></TabletFrame>;
    case "bar": return <MonitorFrame className="mx-auto max-w-lg"><BarDisplayScreen /></MonitorFrame>;
    case "menu": return <BrowserFrame><MenuScreen /></BrowserFrame>;
    case "inventory": return <BrowserFrame><InventoryScreen /></BrowserFrame>;
    case "customer": return <TabletFrame className="mx-auto max-w-lg"><CustomerScreen /></TabletFrame>;
    case "staff": return <BrowserFrame><StaffScreen /></BrowserFrame>;
    case "report": return <BrowserFrame><ReportScreen /></BrowserFrame>;
  }
}

const toneBg = { brand: "from-brand-light to-emerald-50/30", coffee: "from-beige to-cream", slate: "from-slate-100 to-slate-50" };

export function FeatureShowcaseSection() {
  const [active, setActive] = useState(featureDetails[0].id);
  return (
    <section id="tinh-nang" aria-labelledby="features-title" className="section-landing bg-muted">
      <div className="container-page">
        <SectionHeading id="features-title" eyebrow="Tính năng chi tiết" title="Mọi nghiệp vụ của quán, được thiết kế chuyên sâu" lead="Các giao diện bên dưới là bản minh họa định hướng sản phẩm. Một số tính năng đang được phát triển." />
        <nav aria-label="Đi đến tính năng" className="no-scrollbar sticky top-16 z-20 -mx-4 mt-10 flex gap-2 overflow-x-auto bg-muted/95 px-4 py-3 backdrop-blur lg:top-[72px]">
          {featureDetails.map((f) => (
            <a key={f.id} href={`#feature-${f.id}`} onClick={() => setActive(f.id)} className={cn("flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium ring-1 transition-colors", active === f.id ? "bg-heading text-white ring-heading" : "bg-white text-foreground ring-border hover:ring-brand")}>
              <f.icon className="size-4" aria-hidden="true" /> {f.eyebrow}
            </a>
          ))}
        </nav>
        <div className="mt-8 space-y-20 md:space-y-28">
          {featureDetails.map((f, i) => (
            <Reveal key={f.id} as="article" className="grid scroll-mt-40 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div id={`feature-${f.id}`} className={cn("scroll-mt-40", i % 2 === 1 && "lg:order-2")}>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand">
                  <span className="grid size-8 place-items-center rounded-lg bg-brand text-white"><f.icon className="size-4" aria-hidden="true" /></span>
                  {String(i + 1).padStart(2, "0")} · {f.eyebrow}
                </span>
                <h3 className="mt-4 text-2xl font-bold md:text-3xl">{f.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed">{f.desc}</p>
                <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-[15px] text-foreground"><CheckCircle2 className="size-4 shrink-0 text-brand-accent" aria-hidden="true" />{b}</li>
                  ))}
                </ul>
                <p className="mt-5"><span className="demo-tag">Giao diện minh họa · tính năng dự kiến</span></p>
              </div>
              <div className={cn("rounded-3xl bg-gradient-to-br p-5 sm:p-10", toneBg[f.tone], i % 2 === 1 && "lg:order-1")}>
                <Device screen={f.screen} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

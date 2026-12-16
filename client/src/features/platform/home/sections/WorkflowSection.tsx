import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Banknote, QrCode, CreditCard, BellRing } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { Reveal } from "@/components/common/Reveal";
import { cn } from "@/lib/utils";
import { workflowZones, type WorkflowScreen } from "../data/workflow";
import { IsometricCafe, HotspotLayer } from "../components/workflow/IsometricCafe";
import { BrowserFrame, PhoneFrame } from "../components/mockups/DeviceFrames";
import { BarDisplayScreen, CustomerScreen, DashboardScreen, FloorPlanScreen, InventoryScreen, PosScreen, QrMenuScreen } from "../components/mockups/Screens";

function PaymentScreen() {
  return (
    <div className="bg-white p-3 text-[10px]">
      <p className="text-[11px] font-bold text-foreground">Thanh toán · Bàn B03</p>
      <p className="mt-1 text-[18px] font-bold text-brand">132.000đ</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {[{ i: Banknote, l: "Tiền mặt" }, { i: QrCode, l: "QR" }, { i: CreditCard, l: "Thẻ" }].map(({ i: I, l }, k) => (
          <span key={l} className={cn("flex flex-col items-center gap-1 rounded-lg p-2 ring-1", k === 1 ? "bg-brand-light text-brand ring-brand" : "ring-slate-200")}>
            <I className="size-4" />
            {l}
          </span>
        ))}
      </div>
      <div className="mt-2 flex justify-between rounded-md bg-slate-50 p-1.5"><span>Tách hóa đơn</span><span className="font-semibold">2 người · 66.000đ</span></div>
    </div>
  );
}

function PickupScreen() {
  return (
    <div className="bg-slate-900 p-3 text-[10px] text-white">
      <p className="text-[11px] font-bold">Sẵn sàng giao</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {["#1019", "#1020", "#1021"].map((n, i) => (
          <span key={n} className={cn("rounded-lg p-2 text-center", i === 2 ? "bg-emerald-500" : "bg-slate-700")}>
            <span className="block text-[14px] font-bold">{n}</span>
            <span className="text-[8.5px] opacity-80">{i === 2 ? "Bàn B03" : "Mang đi"}</span>
          </span>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1 text-emerald-300"><BellRing className="size-3" /> Thông báo nhân viên phục vụ</p>
    </div>
  );
}

function ZoneScreen({ screen }: { screen: WorkflowScreen }) {
  if (screen === "qr") {
    return (
      <PhoneFrame className="mx-auto w-44">
        <QrMenuScreen step={1} />
      </PhoneFrame>
    );
  }
  const map: Record<Exclude<WorkflowScreen, "qr">, ReactNode> = {
    welcome: <CustomerScreen />,
    pos: <PosScreen compact />,
    floor: <FloorPlanScreen />,
    bar: <BarDisplayScreen />,
    inventory: <InventoryScreen />,
    payment: <PaymentScreen />,
    pickup: <PickupScreen />,
    dashboard: <DashboardScreen />,
  };
  return <BrowserFrame>{map[screen]}</BrowserFrame>;
}

export function WorkflowSection() {
  const [active, setActive] = useState(1);
  const zone = workflowZones.find((z) => z.id === active)!;
  const go = (dir: 1 | -1) => setActive((a) => ((a - 1 + dir + workflowZones.length) % workflowZones.length) + 1);

  return (
    <section id="quy-trinh" aria-labelledby="workflow-title" className="section-landing bg-gradient-to-b from-white to-cream">
      <div className="container-page">
        <SectionHeading
          id="workflow-title"
          eyebrow="Sơ đồ vận hành"
          title="Một ngày vận hành quán cà phê với BizCoffee"
          lead="Chọn từng khu vực trên sơ đồ để xem nghiệp vụ diễn ra ở đó và giao diện phần mềm hỗ trợ."
        />

        <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 lg:hidden" role="tablist" aria-label="Các khu vực">
          {workflowZones.map((z) => (
            <button
              key={z.id}
              type="button"
              role="tab"
              aria-selected={z.id === active}
              onClick={() => setActive(z.id)}
              className={cn("shrink-0 rounded-full px-3.5 py-2 text-sm font-medium ring-1", z.id === active ? "bg-brand text-white ring-brand" : "bg-white text-foreground ring-border")}
            >
              {z.id}. {z.short}
            </button>
          ))}
        </div>

        <Reveal className="mt-6 grid gap-8 lg:mt-12 lg:grid-cols-[1.45fr_1fr] lg:items-center">
          <div className="relative rounded-3xl bg-white p-2 shadow-xl ring-1 ring-beige sm:p-4">
            <div className="relative aspect-[660/450]">
              <IsometricCafe />
              <HotspotLayer zones={workflowZones} active={active} onSelect={setActive} />
            </div>
            <p className="px-2 pb-1 text-xs text-slate-500">Minh họa không gian quán – bấm vào số để xem chi tiết</p>
          </div>

          <div key={zone.id} className="animate-fade-up" aria-live="polite">
            <p className="text-sm font-semibold text-coffee">
              Khu vực {zone.id}/{workflowZones.length}
            </p>
            <h3 className="mt-1 text-2xl font-bold">{zone.title}</h3>
            <p className="mt-3 leading-relaxed">{zone.desc}</p>
            <ul className="mt-4 space-y-2">
              {zone.points.map((p) => (
                <li key={p} className="flex items-center gap-2 text-[15px] text-foreground">
                  <CheckCircle2 className="size-4 text-brand-accent" aria-hidden="true" /> {p}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <ZoneScreen screen={zone.screen} />
            </div>
            <div className="mt-6 flex items-center gap-3">
              <button type="button" onClick={() => go(-1)} className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-semibold text-foreground hover:border-brand">
                <ArrowLeft className="size-4" /> Trước
              </button>
              <button type="button" onClick={() => go(1)} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark">
                Khu vực tiếp theo <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

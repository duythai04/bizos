import { useEffect, useState, type ReactNode } from "react";
import { Pause, Play, ChevronLeft, ChevronRight, Coffee, Check, Receipt, Armchair, Plus, Printer, CupSoda, TrendingUp, Send, HandPlatter, Search, Unlock } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { cn } from "@/lib/utils";
import { TabletFrame } from "../components/mockups/DeviceFrames";
import { BarDisplayScreen, FloorPlanScreen, PosScreen } from "../components/mockups/Screens";
import type { LucideIcon } from "lucide-react";

interface Step {
  title: string;
  desc: string;
  icon: LucideIcon;
  view: "pos" | "options" | "review" | "pay" | "bar" | "done" | "serve" | "revenue" | "floor" | "add" | "bill" | "free";
}

const flows: Record<"counter" | "table", { label: string; steps: Step[] }> = {
  counter: {
    label: "Order tại quầy",
    steps: [
      { title: "Chọn đồ uống", desc: "Thu ngân chọn món theo danh mục hoặc tìm kiếm nhanh.", icon: Coffee, view: "pos" },
      { title: "Size, topping, ghi chú", desc: "Tùy chỉnh từng ly: size L, thêm trân châu, ít đá.", icon: Plus, view: "options" },
      { title: "Kiểm tra đơn hàng", desc: "Xác nhận lại món và tổng tiền với khách.", icon: Search, view: "review" },
      { title: "Thanh toán", desc: "Tiền mặt, chuyển khoản hoặc QR; in hóa đơn.", icon: Receipt, view: "pay" },
      { title: "Chuyển đến pha chế", desc: "Đơn tự động xuất hiện trên màn hình quầy pha chế.", icon: Send, view: "bar" },
      { title: "Hoàn thành đồ uống", desc: "Pha chế bấm hoàn thành, in tem dán ly.", icon: Printer, view: "done" },
      { title: "Giao cho khách", desc: "Gọi số đơn để khách nhận đồ uống.", icon: CupSoda, view: "serve" },
      { title: "Ghi nhận doanh thu", desc: "Doanh thu và tồn kho được cập nhật ngay.", icon: TrendingUp, view: "revenue" },
    ],
  },
  table: {
    label: "Order tại bàn",
    steps: [
      { title: "Chọn bàn", desc: "Nhân viên chọn bàn trống trên sơ đồ.", icon: Armchair, view: "floor" },
      { title: "Tiếp nhận yêu cầu", desc: "Ghi món trên máy tính bảng ngay tại bàn.", icon: Coffee, view: "pos" },
      { title: "Gửi đơn đến pha chế", desc: "Món được gửi thẳng đến quầy, không cần phiếu giấy.", icon: Send, view: "bar" },
      { title: "Phục vụ đồ uống", desc: "Món hoàn thành được đánh dấu đã phục vụ.", icon: HandPlatter, view: "serve" },
      { title: "Gọi thêm món", desc: "Thêm món vào đơn đang mở của bàn.", icon: Plus, view: "add" },
      { title: "Kiểm tra hóa đơn", desc: "In tạm tính, tách hóa đơn nếu khách yêu cầu.", icon: Search, view: "bill" },
      { title: "Thanh toán", desc: "Chọn phương thức và hoàn tất thanh toán.", icon: Receipt, view: "pay" },
      { title: "Giải phóng bàn", desc: "Bàn trở về trạng thái trống, sẵn sàng đón khách mới.", icon: Unlock, view: "free" },
    ],
  },
};

function Panel({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div className="bg-white p-4 text-sm">
      <p className="font-bold text-foreground">{title}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function StepView({ view }: { view: Step["view"] }) {
  switch (view) {
    case "pos":
      return <PosScreen />;
    case "bar":
      return <BarDisplayScreen />;
    case "floor":
      return <FloorPlanScreen />;
    case "options":
      return (
        <Panel title="Trà sữa ô long · 39.000đ">
          {[["Size", ["M", "L +6.000đ"]], ["Topping", ["Trân châu", "Thạch đào", "Kem cheese"]], ["Đá", ["Bình thường", "Ít đá", "Không đá"]]].map(([g, opts]) => (
            <div key={g as string} className="mb-2.5">
              <p className="text-xs text-slate-500">{g as string}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {(opts as string[]).map((o, i) => (
                  <span key={o} className={cn("rounded-md px-2 py-1 text-xs ring-1", i === 1 || o === "Trân châu" ? "bg-brand-light text-brand ring-brand" : "ring-border")}>{o}</span>
                ))}
              </div>
            </div>
          ))}
          <p className="rounded-md bg-amber-50 px-2 py-1.5 text-xs text-amber-800">Ghi chú: ít ngọt</p>
        </Panel>
      );
    case "review":
    case "bill":
      return (
        <Panel title={view === "bill" ? "Tạm tính · Bàn B03" : "Đơn #A-1025"}>
          <ul className="space-y-1.5 text-[13px]">
            <li className="flex justify-between"><span>1× Trà sữa ô long L</span><span>45.000đ</span></li>
            <li className="flex justify-between"><span>2× Cà phê sữa đá</span><span>58.000đ</span></li>
            {view === "bill" && <li className="flex justify-between"><span>1× Tiramisu</span><span>49.000đ</span></li>}
          </ul>
          <p className="mt-3 flex justify-between border-t border-dashed border-border pt-2 font-bold text-foreground"><span>Tổng</span><span>{view === "bill" ? "152.000đ" : "103.000đ"}</span></p>
          {view === "bill" && <p className="mt-2 text-xs text-brand">Có thể tách hóa đơn theo từng người</p>}
        </Panel>
      );
    case "pay":
      return (
        <Panel title="Thanh toán">
          <p className="text-2xl font-bold text-brand">103.000đ</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            {["Tiền mặt", "Chuyển khoản", "QR"].map((m, i) => (
              <span key={m} className={cn("rounded-lg py-2.5 ring-1", i === 2 ? "bg-brand text-white ring-brand" : "ring-border")}>{m}</span>
            ))}
          </div>
        </Panel>
      );
    case "done":
      return (
        <Panel title="In tem ly">
          <div className="mx-auto w-48 rounded-md border border-dashed border-slate-300 p-3 font-mono text-xs">
            <p className="font-bold">#1025 · Mang đi</p>
            <p>Trà sữa ô long – L</p>
            <p>+ Trân châu · Ít đá · Ít ngọt</p>
            <p className="mt-1 text-slate-500">08:42 · Ly 1/1</p>
          </div>
        </Panel>
      );
    case "serve":
      return (
        <Panel title="Sẵn sàng giao">
          <div className="flex items-center gap-3 rounded-xl bg-brand-light p-4">
            <span className="grid size-12 place-items-center rounded-full bg-brand text-white"><Check className="size-6" /></span>
            <span><b className="block text-lg text-foreground">#1025</b>Mời khách nhận đồ uống</span>
          </div>
        </Panel>
      );
    case "add":
      return (
        <Panel title="Bàn B03 · Gọi thêm">
          <p className="text-xs text-slate-500">Đơn đang mở · 3 món đã phục vụ</p>
          <p className="mt-2 flex items-center justify-between rounded-md bg-brand-light px-3 py-2 text-brand"><span>+ 1× Tiramisu</span><span>49.000đ</span></p>
        </Panel>
      );
    case "revenue":
      return (
        <Panel title="Doanh thu hôm nay (minh họa)">
          <p className="text-2xl font-bold text-foreground">8.523.000đ <span className="text-sm font-medium text-brand">+103.000đ</span></p>
          <p className="mt-2 text-xs text-slate-500">Kho tự trừ: 20g trà ô long · 150ml sữa · 1 ly 500ml</p>
        </Panel>
      );
    case "free":
      return (
        <Panel title="Sơ đồ bàn">
          <div className="grid grid-cols-3 gap-2">
            {["B01", "B02", "B03", "B04", "B05", "B06"].map((b) => (
              <span key={b} className={cn("rounded-lg py-3 text-center text-xs font-bold ring-1", b === "B03" ? "bg-white text-brand ring-brand ring-2" : b === "B01" ? "bg-brand text-white ring-brand" : "ring-border")}>
                {b}
                {b === "B03" && <span className="block text-[10px] font-medium">Vừa trống</span>}
              </span>
            ))}
          </div>
        </Panel>
      );
  }
}

export function OrderLifecycleSection() {
  const [tab, setTab] = useState<"counter" | "table">("counter");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = flows[tab].steps;

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % steps.length), 3000);
    return () => window.clearInterval(t);
  }, [playing, steps.length]);

  const switchTab = (t: "counter" | "table") => {
    setTab(t);
    setStep(0);
  };

  const current = steps[step];

  return (
    <section aria-labelledby="lifecycle-title" className="section-landing">
      <div className="container-page">
        <SectionHeading id="lifecycle-title" eyebrow="Vòng đời đơn hàng" title="Theo dõi một đơn hàng từ lúc gọi món đến khi ghi nhận doanh thu" lead="Mô phỏng giao diện – không tạo đơn hàng thật." />

        <div className="mt-10 flex justify-center">
          <div role="tablist" aria-label="Loại order" className="inline-flex rounded-xl bg-muted p-1 ring-1 ring-border">
            {(Object.keys(flows) as ("counter" | "table")[]).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => switchTab(k)} className={cn("rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors", tab === k ? "bg-white text-brand shadow-sm" : "text-slate-600 hover:text-foreground")}>
                {flows[k].label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <ol className="relative space-y-1 before:absolute before:top-4 before:bottom-4 before:left-[19px] before:w-px before:bg-border">
            {steps.map((s, i) => (
              <li key={s.title}>
                <button type="button" onClick={() => { setStep(i); setPlaying(false); }} aria-current={i === step ? "step" : undefined} className={cn("relative flex w-full items-start gap-4 rounded-xl p-2 text-left transition-colors", i === step ? "bg-brand-light" : "hover:bg-muted")}>
                  <span className={cn("relative z-10 grid size-6 shrink-0 translate-x-[7px] place-items-center rounded-full text-[11px] font-bold ring-4 ring-white", i < step ? "bg-brand-accent text-white" : i === step ? "bg-brand text-white" : "bg-white text-slate-500 ring-border")}>
                    {i < step ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className="pl-1">
                    <span className={cn("block font-semibold", i === step ? "text-brand-dark" : "text-foreground")}>{s.title}</span>
                    {i === step && <span className="mt-0.5 block text-sm">{s.desc}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="lg:sticky lg:top-28">
            <div className="rounded-3xl bg-gradient-to-br from-brand-light to-cream p-4 sm:p-8">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-brand-dark">
                <current.icon className="size-4" aria-hidden="true" /> Bước {step + 1}: {current.title}
              </div>
              <TabletFrame>
                <div key={`${tab}-${step}`} className="min-h-56 animate-fade-up">
                  <StepView view={current.view} />
                </div>
              </TabletFrame>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
                <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
              </div>
              <div className="flex gap-2">
                <button type="button" aria-label="Bước trước" onClick={() => setStep((s) => (s - 1 + steps.length) % steps.length)} className="grid size-10 place-items-center rounded-full border border-border hover:border-brand"><ChevronLeft className="size-4" /></button>
                <button type="button" aria-label={playing ? "Tạm dừng" : "Tự động phát"} onClick={() => setPlaying((p) => !p)} className="grid size-10 place-items-center rounded-full bg-brand text-white hover:bg-brand-dark">{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
                <button type="button" aria-label="Bước tiếp theo" onClick={() => setStep((s) => (s + 1) % steps.length)} className="grid size-10 place-items-center rounded-full border border-border hover:border-brand"><ChevronRight className="size-4" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

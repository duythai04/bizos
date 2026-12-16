import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, PlayCircle, Bell, TrendingUp, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import { images } from "../data/images";
import { LaptopFrame, PhoneFrame, PosFrame, TabletFrame } from "../components/mockups/DeviceFrames";
import { DashboardScreen, FloorPlanScreen, PhoneReportScreen, PosScreen } from "../components/mockups/Screens";

const benefits = ["Bán hàng, pha chế và kho trên một hệ thống", "Theo dõi doanh thu mọi lúc, mọi nơi", "Sẵn sàng mở rộng từ một quán đến cả chuỗi"];

export function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-gradient-to-b from-brand-light/70 via-white to-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#04785714_1px,transparent_0)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" aria-hidden="true" />
      <div className="container-page relative grid items-center gap-12 pt-12 pb-16 lg:grid-cols-[1fr_1.15fr] lg:gap-10 lg:pt-16 lg:pb-24">
        <div className="animate-fade-up">
          <span className="eyebrow-pill">
            <Layers className="size-3.5" aria-hidden="true" /> Business Operating System
          </span>
          <h1 id="hero-title" className="mt-5 text-4xl leading-[1.12] font-bold tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Quản lý kinh doanh <span className="text-brand">thông minh hơn</span> cùng BizOS
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">
            Nền tảng quản lý kinh doanh hợp nhất kết nối bán hàng, nhân viên, kho hàng, khách hàng và báo cáo. Khởi đầu với <strong className="font-semibold text-foreground">BizCoffee</strong> – phần mềm quản lý quán cà phê được thiết kế cho cách vận hành của người Việt.
          </p>
          <ul className="mt-6 space-y-2.5">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-[15px] text-foreground">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-accent" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button size="lg" className="h-12 px-6 text-base font-semibold" asChild>
              <Link to={paths.auth.register}>
                Bắt đầu với BizOS <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-6 text-base font-semibold" asChild>
              <Link to={paths.products.coffee}>Khám phá BizCoffee</Link>
            </Button>
          </div>
          <Link to="/#mo-phong" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
            <PlayCircle className="size-5" aria-hidden="true" /> Xem mô phỏng sản phẩm
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-[640px] lg:max-w-none">
          <div className="relative overflow-hidden rounded-3xl shadow-xl">
            <img src={images.heroCafe} alt="Quầy bar quán cà phê hiện đại, nhân viên pha chế đang dùng máy tính bảng bán hàng" width={1344} height={756} fetchPriority="high" className="aspect-[16/11] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-tr from-coffee-dark/50 via-transparent to-transparent" />
          </div>

          <LaptopFrame className="absolute top-[14%] left-[6%] w-[64%] animate-float [animation-delay:-2s] max-sm:hidden">
            <DashboardScreen />
          </LaptopFrame>

          <PosFrame className="absolute right-[3%] bottom-[-6%] w-[46%] sm:w-[40%]">
            <PosScreen compact />
          </PosFrame>

          <TabletFrame className="absolute bottom-[-8%] left-[2%] w-[44%] sm:left-[10%] sm:w-[34%]">
            <FloorPlanScreen className="[&_.grid]:grid-cols-3" />
          </TabletFrame>

          <PhoneFrame className="absolute top-[-4%] right-[2%] w-[26%] animate-float sm:w-[21%]">
            <PhoneReportScreen />
          </PhoneFrame>

          <div className="absolute top-[6%] left-[-2%] hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg ring-1 ring-slate-200 md:flex">
            <span className="grid size-8 place-items-center rounded-lg bg-brand-light text-brand"><Bell className="size-4" /></span>
            <span className="text-xs"><b className="block text-foreground">Đơn mới từ bàn S02</b>Gửi đến quầy pha chế</span>
          </div>
          <div className="absolute bottom-[30%] left-[-4%] hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg ring-1 ring-slate-200 xl:flex">
            <span className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-700"><TrendingUp className="size-4" /></span>
            <span className="text-xs"><b className="block text-foreground">Giờ cao điểm 8:00</b>Theo dõi theo thời gian thực</span>
          </div>
          <p className="absolute right-3 bottom-[-14%] text-[11px] text-slate-500 sm:bottom-[-12%]">* Giao diện và số liệu minh họa</p>
        </div>
      </div>
    </section>
  );
}

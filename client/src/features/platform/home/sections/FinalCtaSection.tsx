import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import { images } from "../data/images";
import { LaptopFrame, PhoneFrame } from "../components/mockups/DeviceFrames";
import { DashboardScreen, PhoneReportScreen } from "../components/mockups/Screens";

export function FinalCtaSection() {
  return (
    <section aria-labelledby="cta-title" className="pb-16 md:pb-24">
      <div className="container-page">
        <div className="relative grid overflow-hidden rounded-3xl bg-brand-dark lg:grid-cols-2">
          <img src={images.heroCafe} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-15" />
          <div className="relative p-8 md:p-14">
            <h2 id="cta-title" className="text-3xl font-bold text-white md:text-4xl">Sẵn sàng thay đổi cách bạn quản lý doanh nghiệp?</h2>
            <p className="mt-4 text-lg text-emerald-50/90">Tạo tài khoản BizOS để theo dõi tiến độ phát triển và là người đầu tiên trải nghiệm BizCoffee.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button size="lg" variant="secondary" className="h-12 bg-white px-6 text-base font-semibold text-brand-hover hover:bg-brand-light" asChild><Link to={paths.auth.register}>Tạo tài khoản BizOS <ArrowRight /></Link></Button>
              <Button size="lg" className="h-12 bg-white/10 px-6 text-base font-semibold ring-1 ring-white/30 hover:bg-white/20" asChild><Link to={paths.products.coffee}>Khám phá BizCoffee</Link></Button>
              <Button size="lg" variant="link" className="h-12 px-4 text-base font-semibold text-white" asChild><Link to="/#mo-phong">Xem mô phỏng sản phẩm</Link></Button>
            </div>
          </div>
          <div className="relative hidden items-end justify-center px-10 pt-12 lg:flex">
            <LaptopFrame className="w-[85%] translate-y-4"><DashboardScreen /></LaptopFrame>
            <PhoneFrame className="absolute right-10 bottom-6 w-[22%]"><PhoneReportScreen /></PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  );
}

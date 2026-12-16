import { Link } from "react-router-dom";
import { UserPlus, MailCheck, Store, Settings2, BookOpen, Rocket } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";

const steps = [
  { icon: UserPlus, t: "Đăng ký tài khoản", d: "Tạo tài khoản BizOS bằng email.", ready: true },
  { icon: MailCheck, t: "Xác thực email", d: "Xác nhận qua liên kết gửi đến hộp thư.", ready: true },
  { icon: Store, t: "Chọn mô hình kinh doanh", d: "Chọn BizCoffee và mô hình quán phù hợp.", ready: false },
  { icon: Settings2, t: "Thiết lập cửa hàng", d: "Tên quán, địa chỉ, khu vực và sơ đồ bàn.", ready: false },
  { icon: BookOpen, t: "Tạo menu và nhân viên", d: "Nhập thực đơn, mời nhân viên, phân quyền.", ready: false },
  { icon: Rocket, t: "Bắt đầu vận hành", d: "Mở ca và bán đơn hàng đầu tiên.", ready: false },
];

export function OnboardingSection() {
  return (
    <section id="bat-dau" aria-labelledby="onboard-title" className="section-landing">
      <div className="container-page">
        <SectionHeading id="onboard-title" eyebrow="Bắt đầu sử dụng" title="Sáu bước để quán của bạn vận hành trên BizOS" />
        <ol className="relative mt-14 grid gap-8 md:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          <span className="absolute top-6 right-[8%] left-[8%] hidden h-0.5 bg-gradient-to-r from-brand via-brand-accent to-border lg:block" aria-hidden="true" />
          {steps.map((s, i) => (
            <li key={s.t} className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center">
              <span className={`relative z-10 grid size-12 shrink-0 place-items-center rounded-full ring-8 ring-white ${s.ready ? "bg-brand text-white" : "bg-brand-light text-brand"}`}><s.icon className="size-5" aria-hidden="true" /></span>
              <div>
                <p className="text-xs font-semibold text-slate-500">Bước {i + 1}</p>
                <h3 className="mt-0.5 font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm">{s.d}</p>
                <span className={`mt-2 inline-block rounded px-2 py-0.5 text-[11px] font-medium ${s.ready ? "bg-brand-light text-brand" : "bg-slate-100 text-slate-600"}`}>{s.ready ? "Đã sẵn sàng" : "Quy trình dự kiến"}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <Button size="lg" className="h-12 px-6 text-base font-semibold" asChild><Link to={paths.auth.register}>Đăng ký tài khoản</Link></Button>
        </div>
      </div>
    </section>
  );
}

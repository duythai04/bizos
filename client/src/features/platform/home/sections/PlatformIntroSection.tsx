import { ShoppingCart, Package, Users, HeartHandshake, BarChart3, Store, Sparkles } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";
import { BrandMark as LogoMark } from "@/components/brand";

const nodes = [
  { icon: ShoppingCart, label: "Bán hàng", x: 50, y: 6 },
  { icon: Package, label: "Kho hàng", x: 89, y: 28 },
  { icon: Users, label: "Nhân viên", x: 89, y: 72 },
  { icon: HeartHandshake, label: "Khách hàng", x: 50, y: 94 },
  { icon: BarChart3, label: "Báo cáo", x: 11, y: 72 },
  { icon: Store, label: "Chi nhánh", x: 11, y: 28 },
];

const qa = [
  { q: "BizOS là gì?", a: "Một nền tảng SaaS đa doanh nghiệp (multi-tenant) cung cấp các giải pháp quản lý chuyên biệt theo ngành, dùng chung một nền tảng tài khoản, dữ liệu và báo cáo." },
  { q: "BizOS hoạt động như thế nào?", a: "Mỗi doanh nghiệp có không gian dữ liệu riêng. Bạn chọn giải pháp phù hợp – bắt đầu với BizCoffee – và truy cập qua trình duyệt trên máy tính, máy POS, máy tính bảng hay điện thoại." },
  { q: "BizOS giải quyết vấn đề gì?", a: "Thay sổ sách rời rạc, file Excel và nhiều phần mềm không kết nối bằng một luồng dữ liệu thống nhất từ lúc khách gọi món đến báo cáo cuối ngày." },
  { q: "Vì sao cần nền tảng hợp nhất?", a: "Khi bán hàng, kho và nhân sự cùng một hệ thống, số liệu khớp nhau tự động, giảm sai sót và giúp chủ quán ra quyết định nhanh hơn." },
];

function EcosystemDiagram() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[480px]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
        <circle cx="50" cy="50" r="38" fill="none" stroke="#a7f3d0" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
        <circle cx="50" cy="50" r="24" fill="#ecfdf5" />
        {nodes.map((n) => (
          <line key={n.label} x1="50" y1="50" x2={n.x} y2={n.y} stroke="#10b981" strokeWidth="0.35" strokeDasharray="1 1.2">
            <animate attributeName="stroke-dashoffset" from="0" to="-4.4" dur="1.6s" repeatCount="indefinite" />
          </line>
        ))}
      </svg>
      <div className="absolute top-1/2 left-1/2 grid size-[30%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl bg-white shadow-xl ring-1 ring-emerald-100">
        <div className="text-center">
          <LogoMark className="mx-auto size-10" />
          <p className="mt-1 text-sm font-bold text-foreground">BizOS</p>
          <p className="text-[10px] text-slate-600">Nền tảng lõi</p>
        </div>
      </div>
      {nodes.map((n) => (
        <div key={n.label} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
          <span className="grid size-11 place-items-center rounded-2xl bg-white text-brand shadow-md ring-1 ring-slate-200 sm:size-12">
            <n.icon className="size-5" aria-hidden="true" />
          </span>
          <span className="rounded-full bg-white/90 px-2 text-xs font-semibold whitespace-nowrap text-foreground">{n.label}</span>
        </div>
      ))}
      <div className="absolute top-[63%] left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-white">
        <Sparkles className="size-3 text-emerald-300" aria-hidden="true" /> AI · lộ trình
      </div>
    </div>
  );
}

export function PlatformIntroSection() {
  return (
    <section id="ve-bizos" aria-labelledby="platform-title" className="section-landing">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <EcosystemDiagram />
        </Reveal>
        <Reveal delay={100}>
          <span className="eyebrow-pill">Về nền tảng BizOS</span>
          <h2 id="platform-title" className="section-title">Một nền tảng – Mọi hoạt động kinh doanh</h2>
          <p className="section-lead">Đơn giản hóa vận hành, nâng cao hiệu quả kinh doanh bằng cách đặt mọi nghiệp vụ trên cùng một nguồn dữ liệu.</p>
          <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {qa.map((item) => (
              <div key={item.q} className="border-l-2 border-brand-accent pl-4">
                <dt className="font-semibold text-foreground">{item.q}</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed">{item.a}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

import { Store, BarChart3, Package, Users, RefreshCw, ShieldCheck, Building2 } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { Reveal } from "@/components/common/Reveal";
import { images } from "../data/images";

const branches = [
  { name: "Quận 1", x: 22, y: 26, rev: 82 },
  { name: "Quận 3", x: 78, y: 22, rev: 64 },
  { name: "Thủ Đức", x: 82, y: 76, rev: 51 },
  { name: "Bình Thạnh", x: 18, y: 78, rev: 58 },
];

const capabilities = [
  { icon: BarChart3, t: "Dashboard tổng hợp toàn chuỗi" },
  { icon: Store, t: "Doanh thu từng chi nhánh" },
  { icon: Package, t: "Kho hàng từng chi nhánh" },
  { icon: Building2, t: "So sánh hiệu quả hoạt động" },
  { icon: Users, t: "Quản lý nhân viên theo điểm bán" },
  { icon: RefreshCw, t: "Đồng bộ menu và giá" },
  { icon: ShieldCheck, t: "Phân quyền theo chi nhánh" },
];

export function MultiBranchSection() {
  return (
    <section id="chi-nhanh" aria-labelledby="branch-title" className="section-landing relative overflow-hidden bg-slate-950 text-slate-300">
      <img src={images.modelChain} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-15" />
      <div className="container-page relative grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading invert align="left" id="branch-title" eyebrow="Quản lý chuỗi · Lộ trình" title="Từ một cửa hàng đến cả hệ thống" lead="Định hướng quản lý chuỗi cửa hàng tập trung: chủ chuỗi nhìn toàn cảnh, quản lý chi nhánh tập trung vận hành." />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {capabilities.map((c) => (
              <li key={c.t} className="flex items-center gap-3 rounded-xl bg-white/5 p-3 text-sm text-white ring-1 ring-white/10">
                <c.icon className="size-4 shrink-0 text-emerald-300" aria-hidden="true" /> {c.t}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-slate-400">Nền tảng multi-tenant đã được thiết kế từ đầu; các nghiệp vụ chuỗi đang trong lộ trình phát triển.</p>
        </div>
        <Reveal className="relative aspect-square w-full max-w-[520px] justify-self-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
            {branches.map((b) => (
              <line key={b.name} x1="50" y1="50" x2={b.x} y2={b.y} stroke="#34d399" strokeWidth="0.4" strokeDasharray="1.2 1.2">
                <animate attributeName="stroke-dashoffset" from="0" to="-4.8" dur="1.4s" repeatCount="indefinite" />
              </line>
            ))}
            <circle cx="50" cy="50" r="30" fill="none" stroke="#ffffff22" strokeWidth="0.3" />
            <circle cx="50" cy="50" r="44" fill="none" stroke="#ffffff14" strokeWidth="0.3" />
          </svg>
          <div className="absolute top-1/2 left-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-3 text-[11px] shadow-2xl">
            <p className="font-bold text-foreground">Toàn chuỗi · Hôm nay</p>
            <p className="text-lg font-bold text-brand">25,5 tr</p>
            <p className="text-[10px] text-slate-500">Dữ liệu minh họa</p>
            <ul className="mt-2 space-y-1">
              {branches.map((b) => (
                <li key={b.name} className="flex items-center gap-1.5">
                  <span className="w-14 shrink-0 truncate">{b.name}</span>
                  <span className="h-1.5 flex-1 rounded-full bg-slate-100"><span className="block h-full rounded-full bg-brand-accent" style={{ width: `${b.rev}%` }} /></span>
                </li>
              ))}
            </ul>
          </div>
          {branches.map((b) => (
            <div key={b.name} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
              <span className="grid size-11 place-items-center rounded-2xl bg-emerald-500 text-white shadow-lg ring-4 ring-emerald-500/25"><Store className="size-5" aria-hidden="true" /></span>
              <span className="mt-1 text-xs font-semibold whitespace-nowrap text-white">{b.name}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

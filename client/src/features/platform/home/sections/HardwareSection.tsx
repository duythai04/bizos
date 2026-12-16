import { QrCode, Landmark, FileText, Bike, Code2 } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { Reveal } from "@/components/common/Reveal";

// simple vector illustrations of generic, unbranded hardware
const hardware = [
  {
    name: "Máy in hóa đơn",
    svg: (
      <svg viewBox="0 0 80 64" className="h-16"><rect x="14" y="22" width="52" height="30" rx="6" fill="#334155" /><rect x="22" y="6" width="36" height="22" rx="2" fill="#fff" stroke="#cbd5e1" /><path d="M28 12h24M28 17h18M28 22h22" stroke="#94a3b8" strokeWidth="2" /><circle cx="56" cy="42" r="3" fill="#10b981" /></svg>
    ),
  },
  {
    name: "Máy in tem đồ uống",
    svg: (
      <svg viewBox="0 0 80 64" className="h-16"><rect x="18" y="18" width="44" height="34" rx="8" fill="#475569" /><rect x="26" y="8" width="28" height="16" rx="2" fill="#fef3c7" stroke="#fcd34d" /><path d="M31 14h18M31 18h12" stroke="#b45309" strokeWidth="2" /></svg>
    ),
  },
  {
    name: "Máy POS",
    svg: (
      <svg viewBox="0 0 80 64" className="h-16"><rect x="12" y="6" width="56" height="36" rx="4" fill="#1e293b" /><rect x="16" y="10" width="48" height="28" rx="2" fill="#ecfdf5" /><rect x="20" y="14" width="10" height="8" rx="1" fill="#10b981" /><rect x="33" y="14" width="10" height="8" rx="1" fill="#a7f3d0" /><rect x="46" y="14" width="14" height="20" rx="1" fill="#fff" /><rect x="36" y="42" width="8" height="10" fill="#64748b" /><rect x="24" y="52" width="32" height="5" rx="2" fill="#334155" /></svg>
    ),
  },
  {
    name: "Máy quét mã",
    svg: (
      <svg viewBox="0 0 80 64" className="h-16"><path d="M22 14h30l8 12-14 6-6 22h-10l4-22-12-6z" fill="#334155" /><path d="M24 16h26" stroke="#f87171" strokeWidth="2" /><path d="M58 22l12-4M58 26l12 0M58 30l12 4" stroke="#f87171" strokeWidth="1.5" opacity="0.7" /></svg>
    ),
  },
  {
    name: "Ngăn kéo đựng tiền",
    svg: (
      <svg viewBox="0 0 80 64" className="h-16"><rect x="8" y="20" width="64" height="32" rx="4" fill="#334155" /><rect x="8" y="36" width="64" height="16" rx="3" fill="#475569" /><rect x="34" y="42" width="12" height="4" rx="2" fill="#cbd5e1" /><rect x="14" y="14" width="18" height="8" fill="#86efac" /><rect x="36" y="14" width="18" height="8" fill="#bbf7d0" /></svg>
    ),
  },
  {
    name: "Màn hình pha chế",
    svg: (
      <svg viewBox="0 0 80 64" className="h-16"><rect x="8" y="6" width="64" height="40" rx="4" fill="#0f172a" /><rect x="13" y="11" width="16" height="30" rx="2" fill="#1e293b" stroke="#f87171" /><rect x="32" y="11" width="16" height="30" rx="2" fill="#1e293b" stroke="#fbbf24" /><rect x="51" y="11" width="16" height="30" rx="2" fill="#1e293b" stroke="#475569" /><rect x="36" y="46" width="8" height="8" fill="#64748b" /><rect x="26" y="54" width="28" height="4" rx="2" fill="#94a3b8" /></svg>
    ),
  },
  {
    name: "Thiết bị thanh toán",
    svg: (
      <svg viewBox="0 0 80 64" className="h-16"><rect x="24" y="4" width="32" height="56" rx="6" fill="#334155" /><rect x="28" y="10" width="24" height="18" rx="2" fill="#ecfdf5" /><text x="40" y="22" textAnchor="middle" fontSize="7" fill="#047857" fontWeight="700">QR</text>{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={29 + c * 8} y={33 + r * 8} width="6" height="5" rx="1" fill="#64748b" />))}</svg>
    ),
  },
];

const integrations = [
  { icon: QrCode, name: "Thanh toán QR", desc: "Hiển thị mã chuyển khoản theo số tiền đơn hàng." },
  { icon: Landmark, name: "Cổng thanh toán", desc: "Kết nối cổng thanh toán trực tuyến khi có đối tác phù hợp." },
  { icon: FileText, name: "Hóa đơn điện tử", desc: "Xuất hóa đơn điện tử theo quy định hiện hành." },
  { icon: Bike, name: "Dịch vụ giao hàng", desc: "Tiếp nhận đơn từ các nền tảng giao đồ ăn." },
  { icon: Code2, name: "API tích hợp", desc: "Mở API để doanh nghiệp kết nối hệ thống riêng." },
];

export function HardwareSection() {
  return (
    <section aria-labelledby="hw-title" className="section-landing">
      <div className="container-page">
        <SectionHeading id="hw-title" eyebrow="Thiết bị & tích hợp · Định hướng" title="Kết nối thiết bị bán hàng quen thuộc tại quầy" lead="BizOS hướng tới tương thích với các dòng thiết bị phổ biến. Chưa có hợp tác chính thức với nhà sản xuất hoặc đối tác nào." />
        <Reveal className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {hardware.map((h) => (
            <figure key={h.name} className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-cream to-beige/60 p-5 text-center" role="img" aria-label={h.name}>
              {h.svg}
              <figcaption className="mt-3 text-sm font-semibold text-foreground">{h.name}</figcaption>
            </figure>
          ))}
        </Reveal>
        <div className="mt-8 grid gap-4 rounded-3xl border border-border bg-muted p-6 sm:grid-cols-2 lg:grid-cols-5">
          {integrations.map((it) => (
            <div key={it.name}>
              <it.icon className="size-6 text-brand" aria-hidden="true" />
              <h3 className="mt-3 font-semibold">{it.name}</h3>
              <p className="mt-1 text-sm">{it.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

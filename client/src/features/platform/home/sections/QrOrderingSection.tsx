import { useEffect, useState } from "react";
import { QrCode, Smartphone, BookOpen, MousePointerClick, Send, CupSoda } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { cn } from "@/lib/utils";
import { images } from "../data/images";
import { PhoneFrame } from "../components/mockups/DeviceFrames";
import { QrMenuScreen } from "../components/mockups/Screens";

const steps = [
  { icon: QrCode, title: "Mã QR đặt trên bàn", desc: "Mỗi bàn có một mã riêng gắn với vị trí bàn." },
  { icon: Smartphone, title: "Khách quét bằng điện thoại", desc: "Mở menu ngay trên trình duyệt, không cần cài ứng dụng." },
  { icon: BookOpen, title: "Xem menu điện tử", desc: "Hình ảnh, giá và trạng thái còn món luôn cập nhật." },
  { icon: MousePointerClick, title: "Chọn đồ uống", desc: "Chọn size, topping và ghi chú như khi gọi tại quầy." },
  { icon: Send, title: "Gửi yêu cầu gọi món", desc: "Nhân viên nhận thông báo và xác nhận đơn." },
  { icon: CupSoda, title: "Quầy pha chế nhận yêu cầu", desc: "Đơn đã xác nhận chuyển thẳng đến màn hình pha chế." },
];

// decorative qr pattern; intentionally not a scannable code
function FakeQr() {
  const cells = Array.from({ length: 81 }, (_, i) => ((i * 7 + (i % 5) * 3) % 4 === 0 || i % 11 === 0));
  return (
    <div className="grid size-full grid-cols-9 gap-px" aria-hidden="true">
      {cells.map((on, i) => {
        const r = Math.floor(i / 9), c = i % 9;
        const finder = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        return <span key={i} className={cn("rounded-[1px]", finder || on ? "bg-slate-900" : "bg-transparent")} />;
      })}
    </div>
  );
}

export function QrOrderingSection() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % steps.length), 3200);
    return () => window.clearInterval(t);
  }, []);
  const phoneStep = active >= 5 ? 2 : active >= 3 ? 1 : 0;

  return (
    <section aria-labelledby="qr-title" className="section-landing">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <div className="relative">
          <div className="overflow-hidden rounded-3xl">
            <img src={images.qrOrder} alt="Khách hàng quét mã QR trên bàn bằng điện thoại để gọi món" loading="lazy" width={1200} height={675} className="aspect-[4/3.4] w-full object-cover" />
          </div>
          <PhoneFrame className="absolute -bottom-6 right-2 w-40 sm:right-6 sm:w-48">
            <QrMenuScreen step={phoneStep} />
          </PhoneFrame>
          <div className="absolute top-5 left-5 rounded-2xl bg-white p-3 shadow-lg">
            <div className="size-16 sm:size-20"><FakeQr /></div>
            <p className="mt-1.5 text-center text-[11px] font-semibold text-foreground">Bàn S02</p>
          </div>
          <p className="mt-10 text-xs text-slate-500">Mã QR trong hình chỉ mang tính minh họa, không dẫn đến địa chỉ nào.</p>
        </div>
        <div>
          <SectionHeading align="left" id="qr-title" eyebrow="Gọi món bằng QR · Dự kiến" title="Khách tự gọi món tại bàn, quầy pha chế nhận ngay" lead="Giảm thời gian chờ nhân viên vào giờ đông khách, đồng thời hạn chế ghi nhầm món." />
          <ol className="mt-8 grid gap-3 sm:grid-cols-2">
            {steps.map((s, i) => (
              <li key={s.title}>
                <button type="button" onClick={() => setActive(i)} className={cn("flex h-full w-full gap-3 rounded-xl p-4 text-left ring-1 transition-all", i === active ? "bg-brand-light ring-brand" : "bg-white ring-border hover:ring-brand/40")}>
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", i === active ? "bg-brand text-white" : "bg-muted text-brand")}><s.icon className="size-4" aria-hidden="true" /></span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{i + 1}. {s.title}</span>
                    <span className="mt-0.5 block text-sm">{s.desc}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

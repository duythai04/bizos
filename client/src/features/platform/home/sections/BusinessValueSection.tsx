import { MousePointerClick, Workflow, PackageSearch, Smartphone } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";

const values = [
  { icon: MousePointerClick, title: "Đơn giản hóa bán hàng", desc: "Giao diện POS trực quan, nhân viên mới làm quen nhanh, thao tác gọn kể cả giờ cao điểm." },
  { icon: Workflow, title: "Kết nối quy trình vận hành", desc: "Đơn từ quầy, bàn hay QR đều đi thẳng đến pha chế, thanh toán và báo cáo – không ghi chép thủ công." },
  { icon: PackageSearch, title: "Kiểm soát chi phí, nguyên liệu", desc: "Định lượng theo công thức, trừ kho theo từng ly bán ra và cảnh báo khi nguyên liệu sắp hết." },
  { icon: Smartphone, title: "Quản lý từ xa", desc: "Chủ quán xem doanh thu, đơn hàng và ca làm việc ngay trên điện thoại, dù không có mặt tại quán." },
];

export function BusinessValueSection() {
  return (
    <section aria-label="Giá trị cốt lõi" className="relative z-10 pt-10 md:pt-14">
      <div className="container-page">
        <div className="grid overflow-hidden rounded-2xl border border-border bg-white shadow-xl shadow-slate-900/5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 80} className="group border-border p-6 transition-colors not-last:border-b hover:bg-brand-light/50 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:not-last:border-r lg:p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-light text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                <v.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{v.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

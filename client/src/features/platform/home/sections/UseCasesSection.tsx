import { useState } from "react";
import { Smartphone, Zap, Scale, Network, CupSoda, AlertCircle, Workflow, Sparkles } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { cn } from "@/lib/utils";

const cases = [
  { icon: Smartphone, who: "Chủ quán", title: "Theo dõi doanh thu từ xa", problem: "Phải gọi điện hỏi nhân viên hoặc chờ cuối ngày mới biết quán bán được bao nhiêu.", flow: ["Mọi đơn hàng ghi nhận tự động trên POS", "Dashboard cập nhật theo thời gian thực", "Chủ quán mở trình duyệt trên điện thoại để xem"], value: "Nắm tình hình kinh doanh mọi lúc mà không cần có mặt tại quán." },
  { icon: Zap, who: "Thu ngân", title: "Nhận món nhanh giờ cao điểm", problem: "Khách xếp hàng dài, ghi order tay dễ sai món, sai topping.", flow: ["Chọn món theo danh mục, tìm kiếm nhanh", "Chọn size, topping bằng nút bấm", "Đơn chuyển thẳng đến quầy pha chế"], value: "Rút ngắn thao tác cho mỗi đơn và giảm nhầm lẫn." },
  { icon: Scale, who: "Quản lý", title: "Kiểm soát nguyên liệu sử dụng", problem: "Không biết nguyên liệu hao hụt ở đâu, thường hết hàng đột ngột.", flow: ["Thiết lập công thức định lượng cho từng món", "Hệ thống trừ kho theo số ly bán ra", "So sánh tồn kho thực tế khi kiểm kê"], value: "Phát hiện chênh lệch sớm và chủ động kế hoạch nhập hàng." },
  { icon: Network, who: "Chủ chuỗi", title: "Theo dõi nhiều cửa hàng", problem: "Mỗi chi nhánh báo cáo một kiểu, tổng hợp mất nhiều thời gian.", flow: ["Các chi nhánh dùng chung menu, cấu trúc dữ liệu", "Dashboard toàn chuỗi tổng hợp tự động", "Phân quyền quản lý theo từng chi nhánh"], value: "So sánh hiệu quả các điểm bán trên cùng một màn hình." },
  { icon: CupSoda, who: "Pha chế", title: "Xử lý chính xác yêu cầu đồ uống", problem: "Phiếu order giấy khó đọc, ghi chú ít đá, ít ngọt dễ bị bỏ sót.", flow: ["Đơn hiển thị trên màn hình theo thứ tự", "Ghi chú được làm nổi bật trên từng ly", "Bấm hoàn thành để báo nhân viên giao món"], value: "Đồ uống đúng yêu cầu, đúng thứ tự, hạn chế làm lại." },
];

export function UseCasesSection() {
  const [i, setI] = useState(0);
  const c = cases[i];
  return (
    <section aria-labelledby="usecase-title" className="section-landing bg-cream">
      <div className="container-page">
        <SectionHeading id="usecase-title" eyebrow="Tình huống sử dụng" title="BizCoffee giải quyết những bài toán hằng ngày như thế nào?" lead="Các tình huống minh họa dựa trên nhu cầu phổ biến của quán đồ uống – không phải câu chuyện của khách hàng thực tế." />
        <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.6fr]">
          <div role="tablist" aria-label="Tình huống" className="flex gap-2 overflow-x-auto no-scrollbar lg:flex-col">
            {cases.map((x, k) => (
              <button key={x.title} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)} className={cn("flex shrink-0 items-center gap-3 rounded-xl p-4 text-left ring-1 transition-colors", k === i ? "bg-white shadow-md ring-coffee/30" : "ring-transparent hover:bg-white/60")}>
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", k === i ? "bg-coffee text-white" : "bg-beige text-coffee")}><x.icon className="size-5" aria-hidden="true" /></span>
                <span>
                  <span className="block text-xs font-semibold text-coffee uppercase">{x.who}</span>
                  <span className="block font-semibold text-foreground">{x.title}</span>
                </span>
              </button>
            ))}
          </div>
          <div key={i} role="tabpanel" className="grid animate-fade-up gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-beige md:grid-cols-3 md:p-8">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-red-600"><AlertCircle className="size-4" aria-hidden="true" /> Vấn đề</p>
              <p className="mt-2 leading-relaxed text-foreground">{c.problem}</p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-brand"><Workflow className="size-4" aria-hidden="true" /> Quy trình dự kiến</p>
              <ol className="mt-2 space-y-2">
                {c.flow.map((f, k) => (
                  <li key={f} className="flex gap-2 text-[15px]"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-light text-xs font-bold text-brand">{k + 1}</span>{f}</li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl bg-brand-light p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand-dark"><Sparkles className="size-4" aria-hidden="true" /> Giá trị mang lại</p>
              <p className="mt-2 leading-relaxed text-foreground">{c.value}</p>
            </div>
            <p className="text-xs text-slate-500 md:col-span-3">Tình huống minh họa.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

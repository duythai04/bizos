import { useState } from "react";
import { ScanLine, Bot, LineChart, PackageSearch, Lightbulb, ShieldAlert, Sparkles, Send } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { cn } from "@/lib/utils";

const aiFeatures = [
  { icon: ScanLine, name: "AI Menu Scanner", desc: "Chụp ảnh menu giấy, hệ thống nhận diện món và giá để tạo thực đơn nhanh." },
  { icon: Bot, name: "AI Business Assistant", desc: "Hỏi đáp về tình hình kinh doanh bằng tiếng Việt tự nhiên." },
  { icon: LineChart, name: "AI Sales Forecast", desc: "Dự báo doanh thu theo ngày trong tuần và mùa vụ." },
  { icon: PackageSearch, name: "AI Inventory Forecast", desc: "Gợi ý lượng nguyên liệu cần nhập dựa trên dự báo bán hàng." },
  { icon: Lightbulb, name: "AI Product Insights", desc: "Phân tích món nào hiệu quả, món nào nên điều chỉnh." },
  { icon: ShieldAlert, name: "AI Anomaly Detection", desc: "Phát hiện bất thường như hủy món, hao hụt hay chênh lệch tiền." },
];

const conversation = [
  { me: true, text: "Tuần này doanh thu so với tuần trước thế nào?" },
  { me: false, text: "Doanh thu tuần này tăng nhẹ so với tuần trước, chủ yếu nhờ khung 7–9 giờ sáng. Nhóm trà trái cây bán tốt hơn, trong khi đá xay giảm." },
  { me: true, text: "Cuối tuần cần chuẩn bị nguyên liệu gì?" },
  { me: false, text: "Nên nhập thêm sữa tươi và đào ngâm – tồn kho hiện tại có thể không đủ cho thứ Bảy. Cà phê hạt vẫn đủ đến đầu tuần sau." },
];

export function AiSection() {
  const [active, setActive] = useState(1);
  return (
    <section aria-labelledby="ai-title" className="section-landing relative overflow-hidden bg-[#06281f] text-slate-300">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#ffffff0a_1px,transparent_1px),linear-gradient(90deg,#ffffff0a_1px,transparent_1px)] [background-size:40px_40px]" aria-hidden="true" />
      <div className="container-page relative">
        <SectionHeading invert id="ai-title" eyebrow="BizOS AI · Lộ trình phát triển" title="Trợ lý thông minh cho quyết định kinh doanh" lead="Các tính năng AI dưới đây đang trong lộ trình nghiên cứu và phát triển, chưa có trong phiên bản hiện tại." />
        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <ul className="grid gap-3 sm:grid-cols-2">
            {aiFeatures.map((f, i) => (
              <li key={f.name}>
                <button type="button" onClick={() => setActive(i)} aria-pressed={i === active} className={cn("h-full w-full rounded-xl p-4 text-left ring-1 transition-colors", i === active ? "bg-emerald-400/10 ring-emerald-400/60" : "bg-white/5 ring-white/10 hover:bg-white/10")}>
                  <f.icon className="size-5 text-emerald-300" aria-hidden="true" />
                  <p className="mt-2 font-semibold text-white">{f.name}</p>
                  <p className="mt-1 text-sm text-slate-400">{f.desc}</p>
                </button>
              </li>
            ))}
          </ul>
          <div className="rounded-2xl bg-white text-slate-600 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-border p-4">
              <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-accent text-white"><Sparkles className="size-4" /></span>
              <div>
                <p className="font-semibold text-foreground">{aiFeatures[active].name}</p>
                <p className="text-xs">Hội thoại mẫu · Dữ liệu minh họa</p>
              </div>
            </div>
            <div className="space-y-3 p-4">
              {conversation.map((m, i) => (
                <p key={i} className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed", m.me ? "ml-auto rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-muted text-foreground")}>
                  {m.text}
                </p>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-border p-3">
              <span className="flex-1 rounded-lg bg-muted px-3 py-2 text-sm text-slate-500">Hỏi BizOS AI về cửa hàng của bạn…</span>
              <span className="grid size-9 place-items-center rounded-lg bg-slate-200 text-slate-500" aria-hidden="true"><Send className="size-4" /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

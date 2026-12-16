import { Link } from "react-router-dom";
import { BookOpenCheck, FileText, PlayCircle, Wrench, LifeBuoy, HelpCircle, Clock } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { images } from "../data/images";

const support = [
  { icon: BookOpenCheck, t: "Hướng dẫn sử dụng", d: "Từng bước thiết lập và vận hành quán." },
  { icon: FileText, t: "Tài liệu sản phẩm", d: "Mô tả chi tiết các mô-đun và cấu hình." },
  { icon: PlayCircle, t: "Video hướng dẫn", d: "Video ngắn cho các thao tác thường dùng." },
  { icon: Wrench, t: "Hỗ trợ kỹ thuật", d: "Hỗ trợ cài đặt thiết bị và xử lý sự cố." },
  { icon: LifeBuoy, t: "Trung tâm trợ giúp", d: "Tra cứu bài viết theo chủ đề." },
];

const articles = [
  { t: "Hướng dẫn mở quán cà phê", c: "Khởi nghiệp", img: images.modelTraditional },
  { t: "Quản lý nguyên liệu hiệu quả", c: "Vận hành", img: images.modelSpecialty },
  { t: "Xây dựng menu đồ uống", c: "Sản phẩm", img: images.modelMilkTea },
  { t: "Quản lý nhân viên quán", c: "Nhân sự", img: images.barista },
  { t: "Phân tích doanh thu", c: "Tài chính", img: images.modelCoworking },
  { t: "Quản lý chuỗi cửa hàng", c: "Mở rộng", img: images.modelChain },
];

export function SupportSection() {
  return (
    <section id="ho-tro" aria-labelledby="support-title" className="section-landing bg-muted">
      <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <SectionHeading align="left" id="support-title" eyebrow="Hỗ trợ khách hàng" title="Đồng hành cùng bạn từ ngày đầu" lead="Các kênh hỗ trợ đang được chuẩn bị và sẽ mở khi BizOS phát hành chính thức. Trong lúc chờ, bạn có thể xem phần câu hỏi thường gặp." />
        <ul className="grid gap-3 sm:grid-cols-2">
          {support.map((s) => (
            <li key={s.t} className="flex gap-3 rounded-xl bg-white p-4 ring-1 ring-border">
              <s.icon className="size-5 shrink-0 text-brand" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">{s.t}</p>
                <p className="text-sm">{s.d}</p>
                <p className="mt-1 text-xs text-slate-500">Sắp ra mắt</p>
              </div>
            </li>
          ))}
          <li>
            <Link to="/#faq" className="flex h-full gap-3 rounded-xl bg-brand p-4 text-white hover:bg-brand-dark">
              <HelpCircle className="size-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Câu hỏi thường gặp</p>
                <p className="text-sm text-emerald-50">Xem ngay các giải đáp →</p>
              </div>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function ResourcesSection() {
  return (
    <section id="tai-nguyen" aria-labelledby="res-title" className="section-landing">
      <div className="container-page">
        <SectionHeading id="res-title" eyebrow="Kiến thức kinh doanh" title="Tài nguyên cho chủ quán đồ uống" lead="Chuyên mục bài viết đang được biên soạn và sẽ sớm ra mắt." />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.t} className="group overflow-hidden rounded-2xl border border-border bg-white">
              <div className="relative aspect-[16/9] overflow-hidden">
                <img src={a.img} alt="" loading="lazy" className="size-full object-cover grayscale-[20%] transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-coffee">{a.c}</span>
              </div>
              <div className="p-5">
                <h3 className="font-semibold">{a.t}</h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500"><Clock className="size-4" aria-hidden="true" /> Sắp ra mắt</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { KeyRound, MailCheck, MonitorSmartphone, Lock, ShieldCheck, Building, Expand, DatabaseBackup } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";

const items = [
  { icon: KeyRound, t: "Xác thực tài khoản", d: "Đăng nhập bằng tài khoản riêng cho từng người dùng." },
  { icon: MailCheck, t: "Xác thực email", d: "Tài khoản mới cần xác nhận email trước khi sử dụng." },
  { icon: MonitorSmartphone, t: "Quản lý phiên đăng nhập", d: "Phiên làm việc được làm mới an toàn và có thể thu hồi." },
  { icon: Lock, t: "Mã hóa mật khẩu", d: "Mật khẩu được băm một chiều, không ai đọc được – kể cả đội ngũ BizOS." },
  { icon: ShieldCheck, t: "Kiểm soát quyền truy cập", d: "Mỗi vai trò chỉ thấy và thao tác đúng phạm vi được cấp." },
  { icon: Building, t: "Kiến trúc multi-tenant", d: "Dữ liệu của từng doanh nghiệp được tách biệt về mặt logic." },
  { icon: Expand, t: "Khả năng mở rộng", d: "Kiến trúc mô-đun cho phép bổ sung giải pháp mới theo lộ trình." },
  { icon: DatabaseBackup, t: "Sao lưu và phục hồi", d: "Định hướng sao lưu định kỳ, sẽ công bố chính sách cụ thể khi phát hành." },
];

export function SecuritySection() {
  return (
    <section id="bao-mat" aria-labelledby="sec-title" className="section-landing">
      <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading align="left" id="sec-title" eyebrow="Bảo mật & công nghệ" title="Dữ liệu kinh doanh của bạn được đặt lên hàng đầu" lead="BizOS được xây dựng trên nền tảng công nghệ hiện đại với các lớp bảo vệ tài khoản và phân quyền ngay từ đầu." />
          <p className="mt-6 rounded-xl bg-muted p-4 text-sm ring-1 ring-border">BizOS chưa công bố chứng nhận bảo mật hay cam kết SLA. Thông tin sẽ được cập nhật khi sản phẩm phát hành chính thức.</p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
          {items.map((it) => (
            <li key={it.t} className="bg-white p-6">
              <it.icon className="size-6 text-brand" aria-hidden="true" />
              <h3 className="mt-3 font-semibold">{it.t}</h3>
              <p className="mt-1.5 text-[15px]">{it.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

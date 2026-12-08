import {
  UserRoundPlus,
  Store,
  Settings,
  ShoppingCart,
  ChartNoAxesCombined,
} from "lucide-react";
import { Container, SectionHeading } from "@/components/common";

const steps = [
  {
    icon: UserRoundPlus,
    title: "Đăng ký tài khoản",
    description: "Tạo tài khoản trên nền tảng BizOS.",
  },
  {
    icon: Store,
    title: "Khởi tạo cửa hàng",
    description: "Thiết lập thông tin doanh nghiệp và chi nhánh.",
  },
  {
    icon: Settings,
    title: "Thiết lập hệ thống",
    description: "Cấu hình thực đơn, bàn và nhân viên.",
  },
  {
    icon: ShoppingCart,
    title: "Bắt đầu bán hàng",
    description: "Tiếp nhận đơn hàng và xử lý thanh toán.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Theo dõi kinh doanh",
    description: "Phân tích báo cáo và hiệu quả vận hành.",
  },
];

export function ProductWorkflow() {
  return (
    <section id="product-workflow" className="scroll-mt-24 py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Quy trình sử dụng dự kiến"
          title="Bắt đầu với 5 bước đơn giản"
          description="Từ khởi tạo cửa hàng đến quản lý toàn bộ hoạt động kinh doanh."
        />

        <div className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="absolute left-[10%] right-[10%] top-10 hidden border-t-2 border-dashed border-emerald-200 lg:block" />

          {steps.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="relative space-y-4 text-center">
              <div className="relative mx-auto flex size-20 items-center justify-center rounded-2xl border bg-white text-brand shadow-sm">
                <Icon className="size-8" />

                <span className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                  {index + 1}
                </span>
              </div>

              <h3 className="font-semibold">{title}</h3>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

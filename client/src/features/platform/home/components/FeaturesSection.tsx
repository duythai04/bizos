import {
  ShoppingCart,
  Package,
  Users,
  ChartNoAxesCombined,
  Store,
  Coffee,
} from "lucide-react";
import { Container, SectionHeading } from "@/components/common";

const features = [
  {
    icon: ShoppingCart,
    title: "Bán hàng thông minh",
    description: "Quản lý gọi món, đơn hàng và thanh toán tại quầy.",
  },
  {
    icon: Coffee,
    title: "Quản lý thực đơn",
    description: "Quản lý đồ uống, danh mục, kích cỡ và giá bán.",
  },
  {
    icon: Package,
    title: "Kiểm soát kho hàng",
    description: "Theo dõi tồn kho, nhập xuất và định lượng nguyên liệu.",
  },
  {
    icon: Users,
    title: "Quản lý nhân viên",
    description: "Quản lý tài khoản, vai trò, phân quyền và ca làm việc.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Báo cáo kinh doanh",
    description: "Theo dõi doanh thu, chi phí và hiệu quả hoạt động.",
  },
  {
    icon: Store,
    title: "Quản lý đa chi nhánh",
    description: "Quản lý tập trung hoạt động của nhiều cửa hàng.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-24 border-y bg-muted py-20 lg:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Tính năng sản phẩm"
          title="Mọi hoạt động trên một nền tảng"
          description="Các phân hệ BizCoffee đang được phát triển để đáp ứng nhu cầu vận hành thực tế của quán cà phê."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border bg-white p-7 transition-shadow hover:shadow-md"
            >
              <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-brand-light text-brand">
                <Icon className="size-6" />
              </div>

              <h3 className="mb-3 text-lg font-semibold">{title}</h3>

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

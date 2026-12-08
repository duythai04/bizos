import { Clock, TrendingUp, ShieldCheck, Layers } from "lucide-react";
import { Container, SectionHeading } from "@/components/common";

const benefits = [
  {
    icon: Clock,
    title: "Tiết kiệm thời gian",
    description:
      "Đơn giản hóa quy trình bán hàng và giảm các công việc quản lý thủ công.",
  },
  {
    icon: TrendingUp,
    title: "Tối ưu kinh doanh",
    description:
      "Hỗ trợ chủ quán đưa ra quyết định dựa trên dữ liệu hoạt động.",
  },
  {
    icon: ShieldCheck,
    title: "Kiểm soát vận hành",
    description:
      "Quản lý quyền truy cập, nhân viên và các hoạt động tại cửa hàng.",
  },
  {
    icon: Layers,
    title: "Quản lý tập trung",
    description:
      "Kết nối các bộ phận bán hàng, kho và quản lý trên cùng một hệ thống.",
  },
];

export function ProductBenefits() {
  return (
    <section className="border-y py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Giá trị mang lại"
          title="Tập trung vào phát triển kinh doanh"
          description="BizCoffee hướng đến việc đơn giản hóa vận hành để chủ quán có thêm thời gian chăm sóc khách hàng và phát triển cửa hàng."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border bg-card p-6 transition-shadow hover:shadow-md"
            >
              <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-brand-light text-brand">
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

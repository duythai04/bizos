import {
  Coffee,
  CupSoda,
  ShoppingBag,
  Store,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Container, SectionHeading } from "@/components/common";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";

const solutions = [
  {
    id: "coffee-shop",
    icon: Coffee,
    title: "Quán cà phê",
    description:
      "Đơn giản hóa hoạt động phục vụ và quản lý quán cà phê hằng ngày.",
    features: [
      "Quản lý bàn và khu vực",
      "Gọi món và thanh toán",
      "Kiểm soát nguyên liệu",
      "Theo dõi doanh thu",
    ],
  },
  {
    id: "beverage-shop",
    icon: CupSoda,
    title: "Quán trà sữa và đồ uống",
    description:
      "Quản lý thực đơn đa dạng, kích cỡ đồ uống và các lựa chọn topping.",
    features: [
      "Quản lý size và topping",
      "Định lượng nguyên liệu",
      "Quản lý đơn hàng",
      "Chương trình khuyến mãi",
    ],
  },
  {
    id: "takeaway",
    icon: ShoppingBag,
    title: "Cửa hàng mang đi",
    description:
      "Tối ưu quy trình tiếp nhận đơn hàng và phục vụ khách hàng tại quầy.",
    features: [
      "Bán hàng tại quầy",
      "Theo dõi trạng thái đơn",
      "Quản lý pha chế",
      "Thanh toán linh hoạt",
    ],
  },
  {
    id: "coffee-chain",
    icon: Store,
    title: "Chuỗi cửa hàng",
    description:
      "Quản lý tập trung nhiều chi nhánh và theo dõi hiệu quả kinh doanh.",
    features: [
      "Quản lý đa chi nhánh",
      "Phân quyền nhân viên",
      "Kiểm soát kho từng cửa hàng",
      "Báo cáo tổng hợp",
    ],
  },
];

export function BusinessSolutionsSection() {
  return (
    <section
      id="solutions"
      className="scroll-mt-24 bg-background py-20 lg:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Giải pháp kinh doanh"
          title="Phù hợp với mô hình của bạn"
          description="BizCoffee đang được phát triển để đáp ứng nhu cầu vận hành của nhiều mô hình kinh doanh cà phê và đồ uống."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {solutions.map(({ id, icon: Icon, title, description, features }) => (
            <article
              key={id}
              className="group flex flex-col rounded-3xl border bg-card p-7 transition-all hover:border-brand/40 hover:shadow-lg sm:p-9"
            >
              <div className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-brand-light text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                <Icon className="size-7" />
              </div>

              <h3 className="text-xl font-bold sm:text-2xl">{title}</h3>

              <p className="mt-3 leading-relaxed text-muted-foreground">
                {description}
              </p>

              <div className="my-6 border-t" />

              <ul className="flex-1 space-y-4">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="size-5 shrink-0 text-brand" />

                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button asChild variant="outline" className="mt-8 h-11 w-fit">
                <Link to={paths.products.coffee}>
                  Tìm hiểu giải pháp
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button asChild size="lg" className="h-12 px-8">
            <Link to={paths.pricing}>
              Xem các gói dịch vụ
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}

import { Link } from "react-router-dom";
import { ArrowRight, ShoppingCart, Store, Armchair, CupSoda, BookOpen, LayoutGrid, Package, Users, TrendingUp, UserCog } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import { images } from "../data/images";
import { PosFrame, TabletFrame } from "../components/mockups/DeviceFrames";
import { BarDisplayScreen, PosScreen } from "../components/mockups/Screens";

const modules = [
  { icon: ShoppingCart, label: "Quản lý bán hàng" },
  { icon: Store, label: "Order tại quầy" },
  { icon: Armchair, label: "Order tại bàn" },
  { icon: CupSoda, label: "Quản lý pha chế" },
  { icon: BookOpen, label: "Quản lý thực đơn" },
  { icon: LayoutGrid, label: "Bàn và khu vực" },
  { icon: Package, label: "Nguyên liệu" },
  { icon: Users, label: "Khách hàng" },
  { icon: TrendingUp, label: "Doanh thu" },
  { icon: UserCog, label: "Nhân viên" },
];

export function CoffeeShowcaseSection() {
  return (
    <section id="giai-phap" aria-labelledby="coffee-title" className="section-landing overflow-hidden bg-cream">
      <div className="container-page grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <span className="eyebrow-pill border-coffee/20 bg-beige text-coffee">BizCoffee</span>
          <h2 id="coffee-title" className="section-title">Giải pháp quản lý toàn diện dành cho quán cà phê hiện đại</h2>
          <p className="section-lead">
            Phần mềm quản lý quán cà phê, quán trà sữa và đồ uống mang đi – từ lúc khách gọi món, pha chế, thanh toán đến báo cáo cuối ngày.
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {modules.map((m) => (
              <li key={m.label} className="flex items-center gap-2.5 rounded-xl bg-white p-3 text-sm font-medium text-foreground ring-1 ring-beige transition-shadow hover:shadow-md">
                <m.icon className="size-4 shrink-0 text-coffee" aria-hidden="true" /> {m.label}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" className="h-12 px-6 text-base font-semibold" asChild>
              <Link to={paths.products.coffee}>
                Tìm hiểu BizCoffee <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-6 text-base font-semibold" asChild>
              <Link to="/#quy-trinh">Xem sơ đồ vận hành</Link>
            </Button>
          </div>
        </Reveal>

        <Reveal delay={120} className="relative pb-10">
          <div className="overflow-hidden rounded-3xl shadow-xl">
            <img src={images.barista} alt="Nhân viên pha chế rót latte art bên máy espresso" loading="lazy" width={1200} height={675} className="aspect-[4/3] w-full object-cover" />
          </div>
          <PosFrame className="absolute -bottom-2 -left-2 w-[58%] sm:-left-8">
            <PosScreen compact />
          </PosFrame>
          <TabletFrame className="absolute top-6 -right-2 w-[52%] sm:-right-8">
            <BarDisplayScreen />
          </TabletFrame>
        </Reveal>
      </div>
    </section>
  );
}

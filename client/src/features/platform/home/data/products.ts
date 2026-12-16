import {
  Coffee,
  UtensilsCrossed,
  Flower2,
  CircleDot,
  ShoppingBag,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { paths } from "@/routes/paths";
import { images } from "./images";

export type EcosystemStatus = "active" | "roadmap";

export interface EcosystemProduct {
  id: string;
  name: string;
  group: string;
  icon: LucideIcon;
  short: string;
  audience: string;
  modules: string[];
  status: EcosystemStatus;
  href?: string;
  image?: string;
  imageAlt: string;
}

export const ecosystemProducts: EcosystemProduct[] = [
  {
    id: "coffee",
    name: "BizCoffee",
    group: "F&B",
    icon: Coffee,
    short: "Quản lý quán cà phê, trà sữa và đồ uống mang đi",
    audience: "Quán cà phê, trà sữa, take-away, chuỗi đồ uống",
    modules: ["POS bán hàng", "Sơ đồ bàn", "Pha chế", "Kho nguyên liệu", "Báo cáo"],
    status: "active",
    href: paths.products.coffee,
    image: images.heroCafe,
    imageAlt: "Không gian quán cà phê hiện đại với quầy pha chế",
  },
  {
    id: "restaurant",
    name: "BizRestaurant",
    group: "F&B",
    icon: UtensilsCrossed,
    short: "Quản lý nhà hàng, bếp và phục vụ tại bàn",
    audience: "Nhà hàng, quán ăn, bếp trung tâm",
    modules: ["Order tại bàn", "Màn hình bếp", "Đặt bàn"],
    status: "roadmap",
    image: images.productRestaurant,
    imageAlt: "Phòng ăn nhà hàng sang trọng",
  },
  {
    id: "spa",
    name: "BizSpa",
    group: "Dịch vụ",
    icon: Flower2,
    short: "Quản lý lịch hẹn, liệu trình cho spa và salon",
    audience: "Spa, salon tóc, thẩm mỹ",
    modules: ["Lịch hẹn", "Liệu trình", "Hoa hồng nhân viên"],
    status: "roadmap",
    image: images.productSpa,
    imageAlt: "Phòng trị liệu spa yên tĩnh",
  },
  {
    id: "billiards",
    name: "BizBilliards",
    group: "Dịch vụ",
    icon: CircleDot,
    short: "Tính giờ bàn, dịch vụ đi kèm cho quán bida",
    audience: "Quán bida, câu lạc bộ giải trí",
    modules: ["Tính giờ bàn", "Dịch vụ kèm", "Hội viên"],
    status: "roadmap",
    image: images.productBilliards,
    imageAlt: "Quán bida hiện đại với nhiều bàn",
  },
  {
    id: "retail",
    name: "BizRetail",
    group: "Bán lẻ",
    icon: ShoppingBag,
    short: "Bán hàng, mã vạch và tồn kho cho cửa hàng bán lẻ",
    audience: "Tạp hóa, cửa hàng tiện lợi, shop thời trang",
    modules: ["Mã vạch", "Tồn kho", "Nhà cung cấp"],
    status: "roadmap",
    imageAlt: "Kệ hàng gọn gàng trong cửa hàng bán lẻ",
  },
  {
    id: "clinic",
    name: "BizClinic",
    group: "Y tế",
    icon: Stethoscope,
    short: "Tiếp đón, lịch khám và hồ sơ cho phòng khám",
    audience: "Phòng khám tư nhân, nha khoa",
    modules: ["Lịch khám", "Hồ sơ bệnh nhân", "Thu phí"],
    status: "roadmap",
    imageAlt: "Quầy tiếp đón phòng khám sạch sẽ",
  },
];

export const productGroups = ["F&B", "Dịch vụ", "Bán lẻ", "Y tế"] as const;

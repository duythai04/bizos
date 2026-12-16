import { paths } from "@/routes/paths";

export interface NavLink {
  label: string;
  href: string;
}

export const mainNav: NavLink[] = [
  { label: "Giải pháp", href: "/#giai-phap" },
  { label: "Tính năng", href: "/#tinh-nang" },
  { label: "Bảng giá", href: paths.pricing },
  { label: "Tài nguyên", href: "/#tai-nguyen" },
  { label: "Về BizOS", href: "/#ve-bizos" },
];

export const footerNav = {
  solutions: [
    { label: "Quán cà phê", href: paths.products.coffee },
    { label: "Quán trà sữa", href: "/#mo-hinh" },
    { label: "Nhà hàng", href: "/#he-sinh-thai" },
    { label: "Chuỗi cửa hàng", href: "/#chi-nhanh" },
    { label: "Doanh nghiệp vừa và nhỏ", href: "/#ve-bizos" },
  ],
  resources: [
    { label: "Hướng dẫn bắt đầu", href: "/#bat-dau" },
    { label: "Tài liệu & hỗ trợ", href: "/#ho-tro" },
    { label: "FAQ", href: "/#faq" },
    { label: "Kiến thức kinh doanh", href: "/#tai-nguyen" },
  ],
  company: [
    { label: "Về BizOS", href: "/#ve-bizos" },
    { label: "Bảng giá", href: paths.pricing },
    { label: "Bảo mật & công nghệ", href: "/#bao-mat" },
  ],
};

import type { PlatformProduct } from "@/types/product.types";

export const products: readonly PlatformProduct[] = [
  {
    id: "bizcoffee",

    slug: "coffee",

    name: "BizCoffee",

    title: "Giải pháp quản lý quán cà phê",

    shortDescription:
      "Quản lý bán hàng, thực đơn, kho nguyên liệu và nhân viên trên một nền tảng.",

    description:
      "BizCoffee được phát triển dành cho các quán cà phê và chuỗi cửa hàng đồ uống, giúp chủ quán quản lý tập trung hoạt động kinh doanh từ bán hàng đến báo cáo.",

    category: "food-and-beverage",

    status: "coming-soon",

    features: [
      {
        id: "pos",
        title: "Bán hàng POS",
        description: "Tạo đơn hàng, gọi món và xử lý thanh toán tại quầy.",
      },
      {
        id: "menu",
        title: "Quản lý thực đơn",
        description: "Quản lý đồ uống, danh mục, kích cỡ, topping và giá bán.",
      },
      {
        id: "table",
        title: "Quản lý bàn",
        description: "Theo dõi trạng thái bàn và quản lý các khu vực phục vụ.",
      },
      {
        id: "inventory",
        title: "Quản lý kho",
        description: "Theo dõi tồn kho, nhập xuất và định lượng nguyên liệu.",
      },
      {
        id: "employee",
        title: "Quản lý nhân viên",
        description: "Quản lý tài khoản, vai trò, phân quyền và ca làm việc.",
      },
      {
        id: "customer",
        title: "Quản lý khách hàng",
        description: "Lưu trữ thông tin khách hàng và chương trình tích điểm.",
      },
      {
        id: "branch",
        title: "Quản lý chi nhánh",
        description: "Quản lý nhiều cửa hàng trên cùng một hệ thống.",
      },
      {
        id: "report",
        title: "Báo cáo kinh doanh",
        description: "Theo dõi doanh thu, chi phí và hiệu quả hoạt động.",
      },
    ],
  },
] as const satisfies readonly PlatformProduct[];

export function getProductBySlug(slug: string): PlatformProduct | undefined {
  return products.find((product) => product.slug === slug);
}

export function getAvailableProducts(): PlatformProduct[] {
  return products.filter((product) => product.status === "available");
}

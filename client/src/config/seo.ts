import type { PageSEOConfig } from "@/types/seo.types";
import { siteConfig } from "@/config/site";

export const seoConfig = {
  siteName: siteConfig.name,
  locale: "vi_VN",
  type: "website",

  pages: {
    home: {
      title: "BizOS - Nền tảng quản lý doanh nghiệp",
      description:
        "BizOS hướng đến cung cấp giải pháp quản lý bán hàng, nhân viên, kho hàng và hoạt động kinh doanh trên một nền tảng tập trung.",
      path: "/",
      keywords: [
        "BizOS",
        "phần mềm quản lý doanh nghiệp",
        "SaaS",
        "quản lý bán hàng",
      ],
    },

    coffee: {
      title: "BizCoffee - Phần mềm quản lý quán cà phê | BizOS",
      description:
        "Khám phá BizCoffee, giải pháp đang được phát triển dành cho quản lý quán cà phê, thực đơn, bán hàng POS, kho nguyên liệu và nhân viên.",
      path: "/products/coffee",
      keywords: [
        "BizCoffee",
        "phần mềm quản lý quán cà phê",
        "phần mềm POS",
        "quản lý quán trà sữa",
      ],
    },

    pricing: {
      title: "Bảng giá và gói dịch vụ BizCoffee | BizOS",
      description:
        "Tham khảo bảng giá dự kiến và so sánh các gói dịch vụ Starter, Professional và Business của BizCoffee.",
      path: "/pricing",
      keywords: [
        "bảng giá BizCoffee",
        "gói dịch vụ BizOS",
        "phần mềm quản lý quán cà phê",
      ],
    },

    login: {
      title: "Đăng nhập | BizOS",
      description: "Đăng nhập vào nền tảng BizOS.",
      path: "/auth/login",
      noIndex: true,
    },

    register: {
      title: "Đăng ký tài khoản | BizOS",
      description: "Đăng ký tài khoản BizOS.",
      path: "/auth/register",
      noIndex: true,
    },

    dashboard: {
      title: "Tổng quan | BizCoffee",
      description: "Không gian quản lý BizCoffee.",
      path: "/coffee/dashboard",
      noIndex: true,
    },

    notFound: {
      title: "Không tìm thấy trang | BizOS",
      description: "Trang bạn yêu cầu không tồn tại.",
      path: "/404",
      noIndex: true,
    },

    forbidden: {
      title: "Không có quyền truy cập | BizOS",
      description: "Bạn không có quyền truy cập trang này.",
      path: "/403",
      noIndex: true,
    },
  } satisfies Record<string, PageSEOConfig>,
} as const;

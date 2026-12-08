import { env } from "@/config/env";

export const siteConfig = {
  name: env.appName,

  fullName: "Business Operating System",

  version: env.appVersion,

  slogan: "Vận hành thông minh, phát triển bền vững",

  description:
    "Nền tảng quản lý doanh nghiệp tập trung, giúp đơn giản hóa vận hành, tối ưu nguồn lực và phát triển kinh doanh.",

  locale: "vi-VN",

  language: "vi",

  currency: "VND",

  timezone: "Asia/Ho_Chi_Minh",

  company: {
    name: "BizOS",
    country: "Việt Nam",
  },

  seo: {
    title: "BizOS - Nền tảng quản lý doanh nghiệp",

    description:
      "BizOS cung cấp giải pháp quản lý doanh nghiệp, bán hàng, nhân viên, kho hàng và báo cáo kinh doanh trên một nền tảng.",

    keywords: [
      "BizOS",
      "BizCoffee",
      "phần mềm quản lý quán cà phê",
      "phần mềm quản lý doanh nghiệp",
      "phần mềm bán hàng",
      "quản lý kho",
      "SaaS",
      "POS",
    ],
  },
} as const;

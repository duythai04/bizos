import type {
  PlanFeature,
  PlanFeatureCode,
  SubscriptionPlan,
  BillingCycle,
} from "@/types/plan.types";

export const planFeatures: readonly PlanFeature[] = [
  {
    code: "pos",
    name: "Bán hàng POS",
    description: "Quản lý gọi món, đơn hàng và thanh toán.",
  },
  {
    code: "menu",
    name: "Quản lý thực đơn",
    description: "Quản lý danh mục, đồ uống và giá bán.",
  },
  {
    code: "table",
    name: "Quản lý bàn",
    description: "Theo dõi trạng thái bàn và khu vực phục vụ.",
  },
  {
    code: "inventory",
    name: "Quản lý kho",
    description: "Quản lý tồn kho và nguyên liệu.",
  },
  {
    code: "customer",
    name: "Quản lý khách hàng",
    description: "Quản lý thông tin và chăm sóc khách hàng.",
  },
  {
    code: "basic-report",
    name: "Báo cáo cơ bản",
    description: "Theo dõi doanh thu và đơn hàng.",
  },
  {
    code: "advanced-report",
    name: "Báo cáo nâng cao",
    description: "Phân tích hiệu quả kinh doanh.",
  },
  {
    code: "multi-branch",
    name: "Quản lý đa chi nhánh",
    description: "Quản lý nhiều cửa hàng tập trung.",
  },
  {
    code: "ai-analytics",
    name: "AI phân tích kinh doanh",
    description: "Hỗ trợ phân tích dữ liệu bằng AI.",
  },
];

const starterFeatures: readonly PlanFeatureCode[] = [
  "pos",
  "menu",
  "table",
  "basic-report",
];

const professionalFeatures: readonly PlanFeatureCode[] = [
  ...starterFeatures,
  "inventory",
  "customer",
  "advanced-report",
  "multi-branch",
];

export const subscriptionPlans: readonly SubscriptionPlan[] = [
  {
    id: "bizcoffee-starter",
    code: "starter",
    name: "Starter",
    description: "Dành cho quán cà phê nhỏ mới bắt đầu.",
    price: {
      monthly: 149000,
      yearly: 1490000,
      currency: "VND",
    },
    limits: {
      maxBranches: 1,
      maxEmployees: 5,
    },
    features: starterFeatures,
    recommended: false,
  },
  {
    id: "bizcoffee-professional",
    code: "professional",
    name: "Professional",
    description: "Dành cho cửa hàng đang phát triển.",
    price: {
      monthly: 299000,
      yearly: 2990000,
      currency: "VND",
    },
    limits: {
      maxBranches: 3,
      maxEmployees: 20,
    },
    features: professionalFeatures,
    recommended: true,
  },
  {
    id: "bizcoffee-business",
    code: "business",
    name: "Business",
    description: "Dành cho chuỗi cửa hàng và doanh nghiệp.",
    price: {
      monthly: 599000,
      yearly: 5990000,
      currency: "VND",
    },
    limits: {
      maxBranches: 10,
      maxEmployees: 100,
    },
    features: [...professionalFeatures, "ai-analytics"],
    recommended: false,
  },
];

export function getPlanPrice(
  plan: SubscriptionPlan,
  cycle: BillingCycle,
): number {
  return plan.price[cycle];
}

export function hasPlanFeature(
  plan: SubscriptionPlan,
  feature: PlanFeatureCode,
): boolean {
  return plan.features.includes(feature);
}

export function getYearlySavings(plan: SubscriptionPlan): number {
  return plan.price.monthly * 12 - plan.price.yearly;
}

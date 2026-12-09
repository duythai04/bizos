export type BillingCycle = "monthly" | "yearly";

export type PlanCode = "starter" | "professional" | "business";

export type PlanFeatureCode =
  | "pos"
  | "menu"
  | "table"
  | "inventory"
  | "customer"
  | "basic-report"
  | "advanced-report"
  | "multi-branch"
  | "ai-analytics";

export interface PlanPrice {
  monthly: number;
  yearly: number;
  currency: "VND";
}

export interface PlanLimits {
  maxBranches: number;
  maxEmployees: number;
}

export interface PlanFeature {
  code: PlanFeatureCode;
  name: string;
  description: string;
}

export interface SubscriptionPlan {
  id: string;
  code: PlanCode;
  name: string;
  description: string;
  price: PlanPrice;
  limits: PlanLimits;
  features: readonly PlanFeatureCode[];
  recommended: boolean;
}

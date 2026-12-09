import { useState } from "react";
import { Container } from "@/components/common";
import { subscriptionPlans } from "@/config/plans";
import type { BillingCycle } from "@/types/plan.types";
import { BillingToggle } from "./BillingToggle";
import { PricingCard } from "./PricingCard";

export function PricingPlans() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  return (
    <section className="pb-20 pt-4 lg:pb-28">
      <Container>
        <BillingToggle value={billingCycle} onChange={setBillingCycle} />

        <div className="mx-auto mt-14 grid max-w-6xl gap-8 lg:grid-cols-3">
          {subscriptionPlans.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              billingCycle={billingCycle}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

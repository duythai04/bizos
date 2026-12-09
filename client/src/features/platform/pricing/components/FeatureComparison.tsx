import { Check, Minus } from "lucide-react";
import { Container, SectionHeading } from "@/components/common";
import {
  hasPlanFeature,
  planFeatures,
  subscriptionPlans,
} from "@/config/plans";

export function FeatureComparison() {
  return (
    <section className="border-y bg-muted py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="So sánh gói dịch vụ"
          title="Lựa chọn gói phù hợp với bạn"
          description="So sánh chi tiết các tính năng và giới hạn sử dụng của từng gói BizCoffee."
        />

        <div className="mt-12 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[680px] text-sm">
            <caption className="sr-only">
              So sánh các gói dịch vụ BizCoffee
            </caption>

            <thead>
              <tr className="border-b bg-secondary">
                <th scope="col" className="p-6 text-left">
                  Tính năng
                </th>

                {subscriptionPlans.map((plan) => (
                  <th key={plan.id} scope="col" className="p-6 text-center">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              <tr className="border-b">
                <th scope="row" className="p-5 text-left font-medium">
                  Số chi nhánh
                </th>

                {subscriptionPlans.map((plan) => (
                  <td key={plan.id} className="p-5 text-center">
                    {plan.limits.maxBranches}
                  </td>
                ))}
              </tr>

              <tr className="border-b">
                <th scope="row" className="p-5 text-left font-medium">
                  Số nhân viên
                </th>

                {subscriptionPlans.map((plan) => (
                  <td key={plan.id} className="p-5 text-center">
                    {plan.limits.maxEmployees}
                  </td>
                ))}
              </tr>

              {planFeatures.map((feature) => (
                <tr
                  key={feature.code}
                  className="border-b last:border-b-0 hover:bg-muted/50"
                >
                  <th scope="row" className="p-5 text-left font-medium">
                    {feature.name}
                  </th>

                  {subscriptionPlans.map((plan) => {
                    const included = hasPlanFeature(plan, feature.code);

                    return (
                      <td key={plan.id} className="p-5 text-center">
                        <span className="sr-only">
                          {included ? "Có hỗ trợ" : "Không hỗ trợ"}
                        </span>

                        {included ? (
                          <Check
                            aria-hidden="true"
                            className="mx-auto size-5 text-brand"
                          />
                        ) : (
                          <Minus
                            aria-hidden="true"
                            className="mx-auto size-5 text-muted-foreground"
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}

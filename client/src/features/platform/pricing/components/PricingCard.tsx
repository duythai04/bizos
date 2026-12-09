import {
  Check,
  Store,
  Users,
  Sparkles,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/utils/currency'
import {
  getPlanPrice,
  getYearlySavings,
  hasPlanFeature,
  planFeatures,
} from '@/config/plans'
import type {
  BillingCycle,
  SubscriptionPlan,
} from '@/types/plan.types'

interface PricingCardProps {
  plan: SubscriptionPlan
  billingCycle: BillingCycle
}

export function PricingCard({
  plan,
  billingCycle,
}: PricingCardProps) {
  const price = getPlanPrice(plan, billingCycle)

  const features = planFeatures.filter((feature) =>
    hasPlanFeature(plan, feature.code),
  )

  return (
    <article
      className={cn(
        'relative flex h-full flex-col rounded-3xl border bg-card p-7 shadow-sm',
        plan.recommended &&
          'border-2 border-brand shadow-xl shadow-emerald-950/5',
      )}
    >
      {plan.recommended && (
        <Badge className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-4 py-2 text-white">
          <Sparkles className="mr-1 size-3" />
          Đề xuất
        </Badge>
      )}

      <div className="space-y-3">
        <h2 className="text-2xl font-bold">
          {plan.name}
        </h2>

        <p className="min-h-12 text-sm leading-relaxed text-muted-foreground">
          {plan.description}
        </p>
      </div>

      <div className="my-7">
        <div className="flex flex-wrap items-baseline gap-1">
          <span className="text-3xl font-extrabold tracking-tight">
            {formatCurrency(price)}
          </span>

          <span className="text-sm text-muted-foreground">
            /{billingCycle === 'monthly' ? 'tháng' : 'năm'}
          </span>
        </div>

        <div className="mt-2 min-h-6">
          {billingCycle === 'yearly' && (
            <p className="text-sm font-medium text-brand">
              Tiết kiệm {formatCurrency(getYearlySavings(plan))}/năm
            </p>
          )}
        </div>
      </div>

      <Button
        disabled
        variant={plan.recommended ? 'default' : 'outline'}
        className="h-12 w-full"
      >
        Sắp ra mắt
      </Button>

      <div className="my-7 border-t" />

      <div className="space-y-4">
        <div className="flex items-center gap-3 text-sm">
          <Store className="size-5 shrink-0 text-brand" />

          <span>
            Tối đa {plan.limits.maxBranches} chi nhánh
          </span>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Users className="size-5 shrink-0 text-brand" />

          <span>
            Tối đa {plan.limits.maxEmployees} nhân viên
          </span>
        </div>
      </div>

      <div className="my-7 border-t" />

      <h3 className="mb-5 text-sm font-semibold">
        Tính năng bao gồm
      </h3>

      <div className="space-y-4">
        {features.map((feature) => (
          <div
            key={feature.code}
            className="flex items-start gap-3 text-sm"
          >
            <Check className="size-5 shrink-0 text-brand" />

            <span>{feature.name}</span>
          </div>
        ))}
      </div>
    </article>
  )
}
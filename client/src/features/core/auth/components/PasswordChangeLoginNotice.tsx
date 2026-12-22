import { CheckCircle2, CircleAlert, ShieldCheck } from "lucide-react";

import type { AuthAnonymousReason } from "../types/auth-state.types";

import { resolveLoginAuthFeedback } from "../utils/auth-feedback";

interface PasswordChangeLoginNoticeProps {
  reason: AuthAnonymousReason | null;
}

export function PasswordChangeLoginNotice({
  reason,
}: PasswordChangeLoginNoticeProps) {
  const feedback = resolveLoginAuthFeedback(reason);

  if (!feedback) {
    return null;
  }

  const success = feedback.tone === "success";

  const Icon = success
    ? CheckCircle2
    : feedback.role === "alert"
      ? CircleAlert
      : ShieldCheck;

  const colorClassName = success
    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
    : "border-amber-200 bg-amber-50 text-amber-900";

  return (
    <div
      role={feedback.role}
      className={`flex items-start gap-3 rounded-xl
        border p-4 text-sm ${colorClassName}`}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

      <div className="min-w-0 space-y-1">
        <p className="font-semibold">{feedback.title}</p>

        <p className="leading-relaxed">{feedback.message}</p>
      </div>
    </div>
  );
}

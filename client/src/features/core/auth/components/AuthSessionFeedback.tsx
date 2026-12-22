import { CheckCircle2, CircleAlert } from "lucide-react";

import type { AuthState } from "../types/auth-state.types";

import { resolveGlobalAuthFeedback } from "../utils/auth-feedback";

interface AuthSessionFeedbackProps {
  state: AuthState;
}

export function AuthSessionFeedback({ state }: AuthSessionFeedbackProps) {
  const feedback = resolveGlobalAuthFeedback(state);

  if (!feedback) {
    return null;
  }

  const success = feedback.tone === "success";

  const Icon = success ? CheckCircle2 : CircleAlert;

  const colorClassName = success
    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
    : "border-amber-200 bg-amber-50 text-amber-900";

  return (
    <div
      role={feedback.role}
      className={`border-b px-4 py-3 text-sm ${colorClassName}`}
    >
      <div
        className="mx-auto flex max-w-7xl
          items-start justify-center gap-2"
      >
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />

        <p className="min-w-0 break-words leading-relaxed">
          {feedback.message}
        </p>
      </div>
    </div>
  );
}

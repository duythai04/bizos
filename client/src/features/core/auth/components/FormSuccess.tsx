import { CheckCircle2 } from "lucide-react";

interface FormSuccessProps {
  message?: string | null;
}

export function FormSuccess({ message }: FormSuccessProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex items-start gap-3
        rounded-lg border border-emerald-200
        bg-emerald-50 p-4 text-emerald-800"
    >
      <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

      <p className="text-sm leading-relaxed">{message}</p>
    </div>
  );
}

import { AlertCircle } from "lucide-react";

interface FormErrorProps {
  message?: string | null;
}

export function FormError({ message }: FormErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-3
        rounded-lg border border-destructive/25
        bg-destructive/5 p-4 text-destructive"
    >
      <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

      <p className="text-sm leading-relaxed">{message}</p>
    </div>
  );
}

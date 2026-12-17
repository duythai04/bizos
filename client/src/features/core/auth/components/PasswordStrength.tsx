import { useMemo } from "react";

import { CheckCircle2, Circle } from "lucide-react";

import { cn } from "@/lib/utils";

import { AUTH_PASSWORD_POLICY } from "../constants/auth.constants";

import {
  hasMinimumPasswordLength,
  isPasswordWithinByteLimit,
} from "../utils/auth-validation.utils";

import {
  evaluatePasswordStrength,
  type PasswordStrengthLevel,
} from "../utils/password-strength.utils";

interface PasswordStrengthProps {
  password: string;
}

const strengthColors: Record<PasswordStrengthLevel, string> = {
  empty: "bg-muted",
  invalid: "bg-muted",
  "very-weak": "bg-red-500",
  weak: "bg-orange-500",
  fair: "bg-amber-500",
  strong: "bg-emerald-500",
  "very-strong": "bg-emerald-700",
};

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const strength = useMemo(
    () => evaluatePasswordStrength(password),
    [password],
  );

  const requirements = [
    {
      label: `Ít nhất ${AUTH_PASSWORD_POLICY.minLength} ký tự`,
      valid: hasMinimumPasswordLength(password),
    },
    {
      label: `Không vượt quá ${AUTH_PASSWORD_POLICY.maxUtf8Bytes} byte UTF-8`,
      valid: password.length > 0 && isPasswordWithinByteLimit(password),
    },
  ];

  return (
    <div className="space-y-3">
      <div
        role="meter"
        aria-label="Độ mạnh mật khẩu"
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={strength.score}
        aria-valuetext={strength.label}
        className="grid grid-cols-5 gap-1.5"
      >
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className={cn(
              "h-1.5 rounded-full transition-colors",
              index < strength.score
                ? strengthColors[strength.level]
                : "bg-muted",
            )}
          />
        ))}
      </div>

      <p className="text-xs text-muted-foreground" aria-live="polite">
        Độ mạnh:{" "}
        <span className="font-medium text-foreground">{strength.label}</span>
      </p>

      <ul className="space-y-2">
        {requirements.map((requirement) => (
          <li
            key={requirement.label}
            className={cn(
              "flex items-center gap-2 text-xs",
              requirement.valid ? "text-emerald-700" : "text-muted-foreground",
            )}
          >
            {requirement.valid ? (
              <CheckCircle2 className="size-4" aria-hidden="true" />
            ) : (
              <Circle className="size-4" aria-hidden="true" />
            )}

            <span className="sr-only">
              {requirement.valid ? "Đạt: " : "Chưa đạt: "}
            </span>

            {requirement.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

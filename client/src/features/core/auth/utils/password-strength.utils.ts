import zxcvbn from "zxcvbn";

import {
  hasMinimumPasswordLength,
  isPasswordWithinByteLimit,
  isBlank,
} from "./auth-validation.utils";

export type PasswordStrengthLevel =
  | "empty"
  | "invalid"
  | "very-weak"
  | "weak"
  | "fair"
  | "strong"
  | "very-strong";

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  score: number;
  label: string;
  meetsPolicy: boolean;
}

const strengthLevels = [
  "very-weak",
  "weak",
  "fair",
  "strong",
  "very-strong",
] as const;

const strengthLabels = [
  "Rất yếu",
  "Yếu",
  "Trung bình",
  "Mạnh",
  "Rất mạnh",
] as const;

export function evaluatePasswordStrength(
  password: string,
): PasswordStrengthResult {
  if (password.length === 0) {
    return {
      level: "empty",
      score: 0,
      label: "Chưa nhập mật khẩu",
      meetsPolicy: false,
    };
  }

  const meetsPolicy =
    !isBlank(password) &&
    hasMinimumPasswordLength(password) &&
    isPasswordWithinByteLimit(password);

  if (!meetsPolicy) {
    return {
      level: "invalid",
      score: 0,
      label: "Chưa đáp ứng yêu cầu",
      meetsPolicy: false,
    };
  }

  const { score } = zxcvbn(password);

  return {
    level: strengthLevels[score],
    score: score + 1,
    label: strengthLabels[score],
    meetsPolicy: true,
  };
}

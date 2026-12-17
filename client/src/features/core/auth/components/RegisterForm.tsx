import type { FormEventHandler } from "react";

import { Link } from "react-router-dom";

import { useWatch, type UseFormReturn } from "react-hook-form";

import { ArrowRight } from "lucide-react";

import { Input } from "@/components/ui/input";
import { paths } from "@/routes/paths";

import { FormField } from "./FormField";
import { PasswordInput } from "./PasswordInput";
import { FormError } from "./FormError";
import { SubmitButton } from "./SubmitButton";
import { PasswordStrength } from "./PasswordStrength";

import { AUTH_USER_POLICY } from "../constants/auth.constants";

import type { RegisterFormInput, RegisterFormValues } from "../schemas";

interface RegisterFormProps {
  form: UseFormReturn<RegisterFormInput, unknown, RegisterFormValues>;

  onSubmit: FormEventHandler<HTMLFormElement>;
  serverError: string | null;
  isSubmitting: boolean;
}

export function RegisterForm({
  form,
  onSubmit,
  serverError,
  isSubmitting,
}: RegisterFormProps) {
  const {
    register,
    control,
    formState: { errors },
  } = form;

  const password = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });

  return (
    <div className="space-y-6">
      <form
        noValidate
        onSubmit={onSubmit}
        aria-label="Biểu mẫu đăng ký"
        aria-busy={isSubmitting}
        className="space-y-5"
      >
        <FormError message={serverError} />

        <FormField
          id="register-full-name"
          label="Họ và tên"
          required
          error={errors.fullName?.message}
        >
          {(props) => (
            <Input
              {...register("fullName")}
              {...props}
              type="text"
              autoComplete="name"
              placeholder="Nguyễn Văn A"
              maxLength={AUTH_USER_POLICY.fullNameMaxLength}
              readOnly={isSubmitting}
              className="h-12"
            />
          )}
        </FormField>

        <FormField
          id="register-email"
          label="Địa chỉ email"
          required
          error={errors.email?.message}
        >
          {(props) => (
            <Input
              {...register("email")}
              {...props}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="email@example.com"
              maxLength={AUTH_USER_POLICY.emailMaxLength}
              readOnly={isSubmitting}
              className="h-12"
            />
          )}
        </FormField>

        <FormField
          id="register-password"
          label="Mật khẩu"
          required
          error={errors.password?.message}
        >
          {(props) => (
            <PasswordInput
              {...register("password")}
              {...props}
              autoComplete="new-password"
              placeholder="Nhập mật khẩu"
              readOnly={isSubmitting}
            />
          )}
        </FormField>

        <PasswordStrength password={password} />

        <FormField
          id="register-confirm-password"
          label="Xác nhận mật khẩu"
          required
          error={errors.confirmPassword?.message}
        >
          {(props) => (
            <PasswordInput
              {...register("confirmPassword")}
              {...props}
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu"
              readOnly={isSubmitting}
            />
          )}
        </FormField>

        <SubmitButton
          loading={isSubmitting}
          loadingText="Đang tạo tài khoản..."
        >
          Tạo tài khoản
          <ArrowRight className="size-4" aria-hidden="true" />
        </SubmitButton>

        <p
          className="text-center text-xs
            leading-relaxed text-muted-foreground"
        >
          Sau khi đăng ký, bạn cần xác thực địa chỉ email để kích hoạt tài khoản
          BizOS.
        </p>
      </form>

      <div className="border-t pt-6">
        <p
          className="text-center text-sm
            text-muted-foreground"
        >
          Đã có tài khoản?{" "}
          <Link
            to={paths.auth.login}
            className="font-semibold text-primary
              hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}

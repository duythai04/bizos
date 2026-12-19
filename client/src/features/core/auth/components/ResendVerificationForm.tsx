import { Mail, ArrowRight, Clock3, CircleAlert } from "lucide-react";

import { Link } from "react-router-dom";

import type { FormEventHandler } from "react";

import type { UseFormReturn } from "react-hook-form";

import { Input } from "@/components/ui/input";

import { paths } from "@/routes/paths";

import { FormField } from "./FormField";

import { SubmitButton } from "./SubmitButton";

import type { ResendVerificationRequest } from "../types";

import type { ResendVerificationFailure } from "../types/resend-verification.types";

interface ResendVerificationFormProps {
  form: UseFormReturn<ResendVerificationRequest>;

  failure: ResendVerificationFailure | null;

  isSubmitting: boolean;

  isCoolingDown: boolean;

  remainingSeconds: number;

  onSubmit: FormEventHandler<HTMLFormElement>;
}

export function ResendVerificationForm({
  form,
  failure,
  isSubmitting,
  isCoolingDown,
  remainingSeconds,
  onSubmit,
}: ResendVerificationFormProps) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <div className="space-y-6">
      <div
        className="flex size-16 items-center
          justify-center rounded-2xl
          bg-emerald-100 text-emerald-700"
      >
        <Mail className="size-8" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Bạn chưa nhận được email?</h2>

        <p
          className="text-sm leading-relaxed
            text-muted-foreground"
        >
          Nhập địa chỉ email đã sử dụng để đăng ký tài khoản BizOS. Chúng tôi sẽ
          xử lý yêu cầu gửi lại liên kết xác thực.
        </p>
      </div>

      {failure && (
        <div
          role="alert"
          className="flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm text-red-800"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

          <p>{failure.message}</p>
        </div>
      )}

      <form
        noValidate
        onSubmit={onSubmit}
        aria-busy={isSubmitting}
        className="space-y-5"
      >
        <FormField
          id="resend-verification-email"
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
              placeholder="name@example.com"
              maxLength={254}
              readOnly={isSubmitting || isCoolingDown}
              className="h-12"
            />
          )}
        </FormField>

        {isCoolingDown && (
          <div
            className="flex items-center gap-2
              rounded-lg bg-muted p-3
              text-sm text-muted-foreground"
          >
            <Clock3 className="size-4 shrink-0" aria-hidden="true" />

            <span>
              Bạn có thể gửi lại sau <strong>{remainingSeconds}</strong> giây.
            </span>
          </div>
        )}

        <SubmitButton
          loading={isSubmitting}
          loadingText="Đang xử lý yêu cầu..."
          disabled={isCoolingDown}
        >
          {isCoolingDown
            ? `Gửi lại sau ${remainingSeconds}s`
            : "Gửi lại email xác thực"}

          {!isCoolingDown && (
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
        </SubmitButton>
      </form>

      <div
        className="rounded-xl border
          bg-muted/30 p-4"
      >
        <p className="text-sm font-semibold">Một số lưu ý</p>

        <ul
          className="mt-2 list-disc space-y-2
            pl-5 text-sm leading-relaxed
            text-muted-foreground"
        >
          <li>Kiểm tra thư mục Spam hoặc Junk.</li>

          <li>Đảm bảo địa chỉ email đã nhập chính xác.</li>

          <li>Sử dụng liên kết xác thực mới nhất nếu nhận được nhiều email.</li>
        </ul>
      </div>

      <p
        className="text-center text-sm
          text-muted-foreground"
      >
        Đã xác thực tài khoản?{" "}
        <Link
          to={paths.auth.login}
          className="font-semibold
            text-primary hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}

import { useEffect, useId, useRef, useState } from "react";

import {
  CheckCircle2,
  CircleAlert,
  LockKeyhole,
  ShieldCheck,
  X,
} from "lucide-react";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { FormField } from "../../auth/components/FormField";

import { PasswordInput } from "../../auth/components/PasswordInput";

import { PasswordStrength } from "../../auth/components/PasswordStrength";

import { SubmitButton } from "../../auth/components/SubmitButton";

import { useChangePassword } from "../hooks/useChangePassword";

import {
  changePasswordSchema,
  type ChangePasswordFormInput,
  type ChangePasswordFormValues,
} from "../schemas/change-password.schema";

import type { ChangePasswordField } from "../types/change-password.types";

interface ChangePasswordFormProps {
  onCancel?: () => void;
}

const initialValues: ChangePasswordFormInput = {
  currentPassword: "",

  newPassword: "",

  confirmPassword: "",
};

const passwordFields: readonly ChangePasswordField[] = [
  "currentPassword",

  "newPassword",

  "confirmPassword",
];

function ChangePasswordSuccess() {
  return (
    <div
      role="status"
      className="flex items-start gap-3
        rounded-xl border border-emerald-200
        bg-emerald-50 p-4 text-sm text-emerald-800"
    >
      <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

      <div className="space-y-1">
        <p className="font-semibold">Đổi mật khẩu thành công</p>

        <p>
          Vui lòng đăng nhập lại bằng mật khẩu mới để tiếp tục sử dụng BizOS.
        </p>
      </div>
    </div>
  );
}

function ChangePasswordUncertain() {
  return (
    <div
      role="alert"
      className="flex items-start gap-3
        rounded-xl border border-amber-200
        bg-amber-50 p-4 text-sm text-amber-900"
    >
      <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

      <div className="space-y-1">
        <p className="font-semibold">Chưa xác định được kết quả đổi mật khẩu</p>

        <p>
          Vui lòng xác thực lại tài khoản trước khi tiếp tục. Không gửi lại yêu
          cầu đổi mật khẩu ngay lúc này.
        </p>
      </div>
    </div>
  );
}

function ChangePasswordFields({ onCancel }: ChangePasswordFormProps) {
  const headingId = useId();

  const mounted = useRef(false);

  const [inputVersion, setInputVersion] = useState(0);

  const {
    state,

    error,

    isSubmitting,

    isRateLimited,

    remainingSeconds,

    canSubmit,

    submit,

    clearFeedback,
  } = useChangePassword();

  const form = useForm<
    ChangePasswordFormInput,
    unknown,
    ChangePasswordFormValues
  >({
    resolver: zodResolver(changePasswordSchema),

    defaultValues: initialValues,

    mode: "onSubmit",

    reValidateMode: "onChange",
  });

  const {
    register,

    handleSubmit,

    reset,

    setError,

    formState: {
      errors,

      isSubmitting: formSubmitting,
    },
  } = form;

  const newPassword =
    useWatch({
      control: form.control,

      name: "newPassword",
    }) ?? "";

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const busy = isSubmitting || formSubmitting;

  const blocked =
    error?.outcome === "unknown" ||
    error?.kind === "unauthorized" ||
    state.status === "session-changed";

  const fieldsDisabled = busy || blocked;

  function resetPasswords() {
    reset(initialValues);

    setInputVersion((version) => version + 1);
  }

  async function onSubmit(values: ChangePasswordFormValues) {
    if (!canSubmit || blocked) {
      return;
    }

    const result = await submit(values);

    if (!mounted.current) {
      return;
    }

    if (result.status === "success" || result.status === "session-changed") {
      resetPasswords();

      return;
    }

    if (result.status !== "failed") {
      return;
    }

    if (
      result.error.outcome === "unknown" ||
      result.error.kind === "unauthorized"
    ) {
      resetPasswords();

      return;
    }

    for (const field of passwordFields) {
      const message = result.error.fieldErrors[field];

      if (message) {
        setError(field, {
          type: "server",

          message,
        });
      }
    }
  }

  function handleCancel() {
    if (busy || blocked) {
      return;
    }

    resetPasswords();

    clearFeedback();

    onCancel?.();
  }

  if (state.status === "success") {
    return <ChangePasswordSuccess />;
  }

  const statusMessage =
    state.status === "busy"
      ? "Một yêu cầu đổi mật khẩu khác đang được xử lý."
      : state.status === "not-ready"
        ? "Phiên đăng nhập chưa sẵn sàng. Vui lòng thử lại sau."
        : state.status === "cancelled"
          ? "Yêu cầu đổi mật khẩu đã được hủy."
          : state.status === "session-changed"
            ? "Phiên đăng nhập đã thay đổi. Vui lòng kiểm tra lại tài khoản."
            : null;

  return (
    <form
      noValidate
      aria-labelledby={headingId}
      aria-busy={busy}
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
    >
      <div className="space-y-1">
        <h2 id={headingId} className="text-lg font-semibold">
          Đổi mật khẩu
        </h2>

        <p className="text-sm text-muted-foreground">
          Cập nhật mật khẩu đăng nhập tài khoản BizOS.
        </p>
      </div>

      <div
        className="flex items-start gap-3
          rounded-xl border border-amber-200
          bg-amber-50 p-4 text-sm text-amber-900"
      >
        <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

        <div className="space-y-1">
          <p className="font-semibold">Lưu ý bảo mật</p>

          <p className="leading-relaxed">
            Khi đổi mật khẩu thành công, bạn sẽ được đăng xuất khỏi tất cả thiết
            bị, kể cả thiết bị hiện tại. Bạn cần đăng nhập lại bằng mật khẩu
            mới.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm text-red-800"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

          <div className="space-y-1">
            <p className="font-semibold">
              {error.outcome === "unknown"
                ? "Chưa xác định được kết quả"
                : "Không thể đổi mật khẩu"}
            </p>

            <p>{error.message}</p>
          </div>
        </div>
      )}

      {statusMessage && (
        <div
          role={state.status === "session-changed" ? "alert" : "status"}
          className="rounded-xl border
            border-amber-200 bg-amber-50
            p-4 text-sm text-amber-900"
        >
          {statusMessage}
        </div>
      )}

      <div className="max-w-xl space-y-5">
        <FormField
          label="Mật khẩu hiện tại"
          required
          error={errors.currentPassword?.message}
        >
          {(fieldProps) => (
            <PasswordInput
              key={`current-${inputVersion}`}
              {...register("currentPassword")}
              {...fieldProps}
              autoComplete="current-password"
              placeholder="Nhập mật khẩu hiện tại"
              disabled={fieldsDisabled}
            />
          )}
        </FormField>

        <FormField
          label="Mật khẩu mới"
          required
          error={errors.newPassword?.message}
        >
          {(fieldProps) => (
            <PasswordInput
              key={`new-${inputVersion}`}
              {...register("newPassword")}
              {...fieldProps}
              autoComplete="new-password"
              placeholder="Nhập mật khẩu mới"
              disabled={fieldsDisabled}
            />
          )}
        </FormField>

        <PasswordStrength password={newPassword} />

        <FormField
          label="Xác nhận mật khẩu mới"
          required
          error={errors.confirmPassword?.message}
        >
          {(fieldProps) => (
            <PasswordInput
              key={`confirm-${inputVersion}`}
              {...register("confirmPassword")}
              {...fieldProps}
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu mới"
              disabled={fieldsDisabled}
            />
          )}
        </FormField>
      </div>

      <div
        className="flex flex-col-reverse gap-3
          border-t pt-5 sm:flex-row
          sm:items-center sm:justify-end"
      >
        <Button
          type="button"
          variant="outline"
          disabled={fieldsDisabled}
          className="h-12 gap-2"
          onClick={handleCancel}
        >
          <X className="size-4" aria-hidden="true" />
          Hủy thay đổi
        </Button>

        <SubmitButton
          loading={busy}
          loadingText="Đang đổi mật khẩu..."
          disabled={!canSubmit || blocked}
          className="sm:w-auto"
        >
          <LockKeyhole className="size-4" aria-hidden="true" />

          {isRateLimited ? `Thử lại sau ${remainingSeconds}s` : "Đổi mật khẩu"}
        </SubmitButton>
      </div>
    </form>
  );
}

export function ChangePasswordForm(props: ChangePasswordFormProps) {
  const authState = useAuthState();

  const session = authState.session;

  if (!session) {
    if (authState.status === "anonymous") {
      if (authState.reason === "password-changed") {
        return <ChangePasswordSuccess />;
      }

      if (authState.reason === "password-change-uncertain") {
        return <ChangePasswordUncertain />;
      }

      if (authState.reason === "remote-password-changed") {
        return (
          <div
            role="status"
            className="rounded-xl border border-amber-200
              bg-amber-50 p-4 text-sm text-amber-900"
          >
            Mật khẩu đã được thay đổi từ một tab khác. Vui lòng đăng nhập lại.
          </div>
        );
      }
    }

    return (
      <div
        role="status"
        className="rounded-xl border bg-muted/40
          p-4 text-sm text-muted-foreground"
      >
        Phiên đăng nhập chưa sẵn sàng. Vui lòng đăng nhập để đổi mật khẩu.
      </div>
    );
  }

  const sessionKey =
    `${session.response.user.publicId}:` + session.response.session.publicId;

  return <ChangePasswordFields key={sessionKey} {...props} />;
}

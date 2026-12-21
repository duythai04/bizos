import { useId } from "react";

import {
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  RefreshCw,
  Save,
  X,
} from "lucide-react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import {
  updateProfileSchema,
  type UpdateProfileFormInput,
  type UpdateProfileFormValues,
} from "../schemas/update-profile.schema";

import { useUpdateProfile } from "../hooks/useUpdateProfile";

import type { UserProfile } from "../types/user-profile.types";

interface UpdateProfileFormProps {
  profile: UserProfile;

  onUpdated: (profile: UserProfile) => void;

  onCancel: () => void;

  onReload?: () => void;

  canReload?: boolean;
}

function getFormValues(profile: UserProfile): UpdateProfileFormInput {
  return {
    fullName: profile.fullName,

    phoneNumber: profile.phoneNumber ?? "",
  };
}

export function UpdateProfileForm({
  profile,

  onUpdated,

  onCancel,

  onReload,

  canReload = true,
}: UpdateProfileFormProps) {
  const fullNameId = useId();

  const phoneNumberId = useId();

  const {
    state,

    error,

    isSubmitting,

    isReloadRequired,

    canSubmit,

    submit,

    clearFeedback,
  } = useUpdateProfile();

  const form = useForm<
    UpdateProfileFormInput,
    unknown,
    UpdateProfileFormValues
  >({
    resolver: zodResolver(updateProfileSchema),

    defaultValues: getFormValues(profile),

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

      isDirty,
    },
  } = form;

  async function onSubmit(values: UpdateProfileFormValues) {
    if (!canSubmit || !isDirty) {
      return;
    }

    const result = await submit(values);

    if (!result) {
      return;
    }

    if (result.status === "success") {
      reset(getFormValues(result.profile));

      onUpdated(result.profile);

      return;
    }

    if (result.status !== "failed") {
      return;
    }

    const fieldErrors = result.error.fieldErrors;

    if (fieldErrors.fullName) {
      setError("fullName", {
        type: "server",

        message: fieldErrors.fullName,
      });
    }

    if (fieldErrors.phoneNumber) {
      setError("phoneNumber", {
        type: "server",

        message: fieldErrors.phoneNumber,
      });
    }
  }

  function handleCancel() {
    if (isSubmitting || isReloadRequired) {
      return;
    }

    reset();

    clearFeedback();

    onCancel();
  }

  const fieldsReadOnly = isSubmitting || isReloadRequired;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={isSubmitting}
      className="space-y-6"
    >
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Chỉnh sửa thông tin cá nhân</h2>

        <p className="text-sm text-muted-foreground">
          Cập nhật họ tên và số điện thoại cho tài khoản BizOS của bạn.
        </p>
      </div>

      {state.status === "success" && (
        <div
          role="status"
          className="flex items-start gap-3
            rounded-xl border border-emerald-200
            bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

          <div className="space-y-1">
            <p className="font-semibold">Cập nhật thành công</p>

            <p>Thông tin cá nhân của bạn đã được lưu.</p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm text-red-800"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

          <div className="space-y-1">
            <p className="font-semibold">Không thể xác nhận cập nhật</p>

            <p>{error.message}</p>
          </div>
        </div>
      )}

      {state.status === "busy" && (
        <div
          role="status"
          className="rounded-lg border
            border-amber-200 bg-amber-50
            p-4 text-sm text-amber-900"
        >
          Một yêu cầu cập nhật khác đang được xử lý.
        </div>
      )}

      {state.status === "not-ready" && (
        <div
          role="status"
          className="rounded-lg border
            border-amber-200 bg-amber-50
            p-4 text-sm text-amber-900"
        >
          Phiên đăng nhập chưa sẵn sàng. Vui lòng thử lại sau.
        </div>
      )}

      {state.status === "session-changed" && (
        <div
          role="alert"
          className="rounded-lg border
            border-amber-200 bg-amber-50
            p-4 text-sm text-amber-900"
        >
          Phiên đăng nhập đã thay đổi. Vui lòng kiểm tra lại tài khoản.
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor={fullNameId} className="text-sm font-medium">
            Họ và tên
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          </label>

          <Input
            {...register("fullName")}
            id={fullNameId}
            autoComplete="name"
            placeholder="Nhập họ và tên"
            readOnly={fieldsReadOnly}
            aria-required="true"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={
              errors.fullName ? `${fullNameId}-error` : undefined
            }
            className="h-11"
          />

          {errors.fullName?.message && (
            <p
              id={`${fullNameId}-error`}
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor={phoneNumberId} className="text-sm font-medium">
            Số điện thoại
          </label>

          <Input
            {...register("phoneNumber")}
            id={phoneNumberId}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Nhập số điện thoại"
            readOnly={fieldsReadOnly}
            aria-invalid={Boolean(errors.phoneNumber)}
            aria-describedby={
              errors.phoneNumber
                ? `${phoneNumberId}-error`
                : `${phoneNumberId}-description`
            }
            className="h-11"
          />

          {errors.phoneNumber?.message ? (
            <p
              id={`${phoneNumberId}-error`}
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.phoneNumber.message}
            </p>
          ) : (
            <p
              id={`${phoneNumberId}-description`}
              className="text-xs text-muted-foreground"
            >
              Có thể để trống nếu không sử dụng.
            </p>
          )}
        </div>
      </div>

      <div
        className="flex flex-col-reverse gap-3
          border-t pt-5 sm:flex-row
          sm:items-center sm:justify-end"
      >
        {isReloadRequired ? (
          <Button
            type="button"
            disabled={!canReload}
            onClick={() => {
              if (onReload) {
                onReload();

                return;
              }

              window.location.reload();
            }}
            className="gap-2"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Tải lại hồ sơ
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleCancel}
              className="gap-2"
            >
              <X className="size-4" aria-hidden="true" />
              Hủy thay đổi
            </Button>

            <Button
              type="submit"
              disabled={!canSubmit || !isDirty}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Đang lưu...
                </>
              ) : (
                <>
                  <Save className="size-4" aria-hidden="true" />
                  Lưu thay đổi
                </>
              )}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}

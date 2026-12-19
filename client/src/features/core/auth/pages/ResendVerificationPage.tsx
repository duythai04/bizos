import { AuthLayout } from "../layouts/AuthLayout";

import { ResendVerificationForm } from "../components/ResendVerificationForm";

import { ResendVerificationSuccess } from "../components/ResendVerificationSuccess";

import { useResendVerificationForm } from "../hooks/useResendVerificationForm";

export function ResendVerificationPage() {
  const {
    form,
    state,
    failure,
    submittedEmail,
    isSubmitting,
    isCoolingDown,
    remainingSeconds,
    handleSubmit,
    resend,
    editEmail,
  } = useResendVerificationForm();

  const showSuccess =
    state === "success" || (state === "submitting" && Boolean(submittedEmail));

  return (
    <>
      <title>Gửi lại email xác thực | BizOS</title>

      <meta
        name="description"
        content="Yêu cầu gửi lại email xác thực tài khoản BizOS."
      />

      <meta name="robots" content="noindex, nofollow" />

      <AuthLayout
        title="Gửi lại email xác thực"
        description="Hoàn tất quá trình kích hoạt tài khoản của bạn."
      >
        {showSuccess ? (
          <ResendVerificationSuccess
            email={submittedEmail}
            remainingSeconds={remainingSeconds}
            isCoolingDown={isCoolingDown}
            isSubmitting={isSubmitting}
            onResend={resend}
            onEditEmail={editEmail}
          />
        ) : (
          <ResendVerificationForm
            form={form}
            failure={failure}
            isSubmitting={isSubmitting}
            isCoolingDown={isCoolingDown}
            remainingSeconds={remainingSeconds}
            onSubmit={handleSubmit}
          />
        )}
      </AuthLayout>
    </>
  );
}

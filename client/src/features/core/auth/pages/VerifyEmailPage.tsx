import { LoaderCircle } from "lucide-react";

import { AuthLayout } from "../layouts/AuthLayout";

import { VerifyEmailReady } from "../components/VerifyEmailReady";

import { VerifyEmailSuccess } from "../components/VerifyEmailSuccess";

import { VerifyEmailFailure } from "../components/VerifyEmailFailure";

import { useVerifyEmail } from "../hooks/useVerifyEmail";

export function VerifyEmailPage() {
  const { state, failure, verify, isVerifying } = useVerifyEmail();

  return (
    <>
      <title>Xác thực email | BizOS</title>

      <meta
        name="description"
        content="Xác thực địa chỉ email và kích hoạt tài khoản BizOS."
      />

      <meta name="robots" content="noindex, nofollow" />

      <AuthLayout
        title="Xác thực email"
        description="Hoàn tất quá trình kích hoạt tài khoản BizOS."
      >
        {state === "initializing" && (
          <div
            role="status"
            className="flex items-center
              justify-center gap-3 py-12
              text-sm text-muted-foreground"
          >
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            Đang kiểm tra liên kết...
          </div>
        )}

        {(state === "ready" || state === "verifying") && (
          <VerifyEmailReady
            isVerifying={isVerifying}
            onVerify={() => {
              void verify();
            }}
          />
        )}

        {state === "success" && <VerifyEmailSuccess />}

        {(state === "invalid" || state === "error") && failure && (
          <VerifyEmailFailure
            failure={failure}
            onRetry={() => {
              void verify();
            }}
          />
        )}
      </AuthLayout>
    </>
  );
}

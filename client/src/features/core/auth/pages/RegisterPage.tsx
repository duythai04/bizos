import { AuthLayout } from "../layouts/AuthLayout";

import { RegisterForm } from "../components/RegisterForm";
import { RegisterSuccess } from "../components/RegisterSuccess";

import { useRegisterForm } from "../hooks/useRegisterForm";

export function RegisterPage() {
  const { form, onSubmit, serverError, registeredUser, isSubmitting } =
    useRegisterForm();

  return (
    <>
      <title>Đăng ký tài khoản | BizOS</title>

      <meta
        name="description"
        content="Tạo tài khoản BizOS để bắt đầu quản lý hoạt động kinh doanh của bạn."
      />

      <meta name="robots" content="noindex, nofollow" />

      <AuthLayout
        title={registeredUser ? "Xác thực email" : "Tạo tài khoản"}
        description={
          registeredUser
            ? "Hoàn tất bước cuối cùng để kích hoạt tài khoản BizOS."
            : "Bắt đầu hành trình quản lý doanh nghiệp cùng BizOS."
        }
      >
        {registeredUser ? (
          <RegisterSuccess email={registeredUser.email} />
        ) : (
          <RegisterForm
            form={form}
            onSubmit={onSubmit}
            serverError={serverError}
            isSubmitting={isSubmitting}
          />
        )}
      </AuthLayout>
    </>
  );
}

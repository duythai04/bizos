import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { AuthLayout } from "../layouts/AuthLayout";
import { PasswordInput } from "../components/PasswordInput";

import { paths } from "@/routes/paths";

export function LoginPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      "Giao diện đã sẵn sàng. Chức năng đăng nhập sẽ được kết nối với hệ thống xác thực BizOS.",
    );
  }

  return (
    <AuthLayout
      title="Chào mừng trở lại!"
      description="Đăng nhập vào tài khoản BizOS để tiếp tục quản lý doanh nghiệp của bạn."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Địa chỉ email</Label>

          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            maxLength={254}
            required
            className="h-12"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Mật khẩu</Label>

          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu của bạn"
            required
          />

          <p className="text-right text-xs text-muted-foreground">
            Chức năng quên mật khẩu đang được tích hợp
          </p>
        </div>

        {message && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700"
          >
            <Info className="mt-0.5 size-4 shrink-0" />
            <p>{message}</p>
          </div>
        )}

        <Button
          type="submit"
          className="h-12 w-full gap-2 text-base font-semibold"
        >
          Đăng nhập
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Bạn chưa có tài khoản?{" "}
        <Link
          to={paths.auth.register}
          className="font-semibold text-brand hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </AuthLayout>
  );
}

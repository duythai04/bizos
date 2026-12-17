import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { AuthLayout } from "../layouts/AuthLayout";
import { PasswordInput } from "../components/PasswordInput";

import { paths } from "@/routes/paths";

export function RegisterPage() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    const formData = new FormData(event.currentTarget);

    const fullName = String(formData.get("fullName") ?? "").trim();

    const password = String(formData.get("password") ?? "");

    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (Array.from(fullName).length < 2) {
      setError("Họ và tên phải có ít nhất 2 ký tự.");
      return;
    }

    if (Array.from(password).length < 12) {
      setError("Mật khẩu phải có ít nhất 12 ký tự.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Mật khẩu không được vượt quá 72 byte UTF-8.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setMessage(
      "Dữ liệu hợp lệ. Chức năng tạo tài khoản sẽ được kết nối với Backend BizOS.",
    );
  }

  return (
    <AuthLayout
      title="Tạo tài khoản BizOS"
      description="Bắt đầu hành trình quản lý doanh nghiệp thông minh cùng BizOS."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="fullName">Họ và tên</Label>

          <Input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Nguyễn Văn A"
            maxLength={150}
            required
            className="h-12"
          />
        </div>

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
            autoComplete="new-password"
            placeholder="Tạo mật khẩu"
            required
          />

          <p className="text-xs text-muted-foreground">
            Sử dụng ít nhất 12 ký tự.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Xác nhận mật khẩu</Label>

          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            required
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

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
          Tạo tài khoản
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Bạn đã có tài khoản?{" "}
        <Link
          to={paths.auth.login}
          className="font-semibold text-brand hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </AuthLayout>
  );
}

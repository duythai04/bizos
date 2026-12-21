import type { ReactNode } from "react";

import { BadgeCheck, UserRound } from "lucide-react";

import type { UserProfile } from "../../types/user-profile.types";

import {
  formatProfileDate,
  formatProfilePhone,
} from "../../utils/profile-display";

interface ProfileFieldProps {
  label: string;

  children: ReactNode;
}

function ProfileField({ label, children }: ProfileFieldProps) {
  return (
    <div className="min-w-0 space-y-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>

      <dd className="break-words text-sm font-medium">{children}</dd>
    </div>
  );
}

interface UserProfileDetailsProps {
  profile: UserProfile;
}

export function UserProfileDetails({ profile }: UserProfileDetailsProps) {
  return (
    <div className="space-y-6">
      <section
        aria-label="Thông tin cá nhân"
        className="space-y-6 rounded-xl border bg-card p-5 sm:p-6"
      >
        <div className="flex items-center gap-4">
          <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="size-9" aria-hidden="true" />
          </div>

          <div className="min-w-0 space-y-2">
            <h2 className="break-words text-xl font-semibold">
              {profile.fullName}
            </h2>

            <p className="break-all text-sm text-muted-foreground">
              {profile.email}
            </p>

            {profile.status === "ACTIVE" && (
              <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                Đang hoạt động
              </span>
            )}
          </div>
        </div>

        <dl className="grid gap-6 border-t pt-6 sm:grid-cols-2">
          <ProfileField label="Họ và tên">{profile.fullName}</ProfileField>

          <ProfileField label="Địa chỉ email">{profile.email}</ProfileField>

          <ProfileField label="Số điện thoại">
            {formatProfilePhone(profile.phoneNumber)}
          </ProfileField>

          <ProfileField label="Xác thực email">
            {profile.emailVerified ? (
              <span className="inline-flex items-center gap-2 text-emerald-700">
                <BadgeCheck className="size-4" aria-hidden="true" />
                Đã xác thực
              </span>
            ) : (
              <span className="text-amber-700">Chưa xác thực</span>
            )}
          </ProfileField>
        </dl>
      </section>

      <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Thông tin tài khoản</h2>

        <dl className="grid gap-6 sm:grid-cols-2">
          <ProfileField label="Ngày tạo tài khoản">
            {formatProfileDate(profile.createdAt)}
          </ProfileField>

          <ProfileField label="Đăng nhập gần nhất">
            {formatProfileDate(profile.lastLoginAt)}
          </ProfileField>
        </dl>
      </section>
    </div>
  );
}

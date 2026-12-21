import { useState } from "react";

import { CheckCircle2, Pencil, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useUserProfile } from "../hooks/useUserProfile";

import { UserProfileDetails } from "../components/profile/UserProfileDetails";

import { UserProfileLoading } from "../components/profile/UserProfileLoading";

import { UserProfileError } from "../components/profile/UserProfileError";

import { UpdateProfileForm } from "../components/UpdateProfileForm";

import type { ProfileIdentity, UserProfile } from "../types/user-profile.types";

interface ProfileHeaderProps {
  isLoading: boolean;

  canReload: boolean;

  isEditing?: boolean;

  onReload: () => void;

  onEdit?: () => void;
}

function ProfileHeader({
  isLoading,

  canReload,

  isEditing = false,

  onReload,

  onEdit,
}: ProfileHeaderProps) {
  return (
    <header
      className="flex flex-wrap items-start
        justify-between gap-4"
    >
      <div className="space-y-2">
        <h1
          className="text-2xl font-bold
            tracking-tight sm:text-3xl"
        >
          Hồ sơ cá nhân
        </h1>

        <p className="text-sm text-muted-foreground">
          Thông tin cá nhân của tài khoản BizOS.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          disabled={!canReload || isEditing}
          onClick={onReload}
        >
          <RefreshCw
            className={isLoading ? "size-4 animate-spin" : "size-4"}
            aria-hidden="true"
          />
          Tải lại
        </Button>

        {onEdit && !isEditing && (
          <Button
            type="button"
            className="gap-2"
            disabled={!canReload}
            onClick={onEdit}
          >
            <Pencil className="size-4" aria-hidden="true" />
            Chỉnh sửa thông tin
          </Button>
        )}
      </div>
    </header>
  );
}

interface ProfileContentProps {
  profile: UserProfile;

  identity: ProfileIdentity;

  canReload: boolean;

  onReload: () => void;

  onUpdated: (
    identity: ProfileIdentity,

    profile: UserProfile,
  ) => boolean;
}

function ProfileContent({
  profile,

  identity,

  canReload,

  onReload,

  onUpdated,
}: ProfileContentProps) {
  const [isEditing, setIsEditing] = useState(false);

  const [updated, setUpdated] = useState(false);

  function handleEdit() {
    setUpdated(false);

    setIsEditing(true);
  }

  function handleCancel() {
    setIsEditing(false);
  }

  function handleUpdated(updatedProfile: UserProfile) {
    const accepted = onUpdated(
      identity,

      updatedProfile,
    );

    if (!accepted) {
      return;
    }

    setIsEditing(false);

    setUpdated(true);
  }

  return (
    <>
      <ProfileHeader
        isLoading={false}
        canReload={canReload}
        isEditing={isEditing}
        onReload={onReload}
        onEdit={handleEdit}
      />

      {updated && !isEditing && (
        <div
          role="status"
          className="flex items-start gap-3
            rounded-xl border border-emerald-200
            bg-emerald-50 p-4 text-sm
            text-emerald-800"
        >
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />

          <p>Cập nhật thông tin cá nhân thành công.</p>
        </div>
      )}

      {isEditing ? (
        <section
          className="rounded-xl border
            bg-card p-5 sm:p-6"
        >
          <UpdateProfileForm
            profile={profile}
            onUpdated={handleUpdated}
            onCancel={handleCancel}
            onReload={onReload}
            canReload={canReload}
          />
        </section>
      ) : (
        <UserProfileDetails profile={profile} />
      )}
    </>
  );
}

export function AccountProfilePage() {
  const {
    state,

    error,

    isLoading,

    canReload,

    reload,

    acceptUpdatedProfile,
  } = useUserProfile();

  return (
    <div className="space-y-6" aria-busy={isLoading}>
      {state.status === "success" ? (
        <ProfileContent
          key={`${state.identity.userPublicId}:${state.identity.sessionPublicId}`}
          profile={state.profile}
          identity={state.identity}
          canReload={canReload}
          onReload={() => void reload()}
          onUpdated={acceptUpdatedProfile}
        />
      ) : (
        <>
          <ProfileHeader
            isLoading={isLoading}
            canReload={canReload}
            onReload={() => void reload()}
          />

          {(state.status === "idle" || isLoading) && <UserProfileLoading />}

          {error && (
            <UserProfileError
              error={error}
              canRetry={canReload}
              onRetry={() => void reload()}
            />
          )}
        </>
      )}
    </div>
  );
}

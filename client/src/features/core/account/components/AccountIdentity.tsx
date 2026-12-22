import { AccountAvatar, type AccountAvatarSize } from "./AccountAvatar";

interface AccountIdentityProps {
  fullName: string;

  email: string;

  size?: AccountAvatarSize;
}

export function AccountIdentity({
  fullName,

  email,

  size = "md",
}: AccountIdentityProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <AccountAvatar fullName={fullName} size={size} />

      <div className="min-w-0 flex-1 space-y-1">
        <p className="break-words text-sm font-semibold">{fullName}</p>

        <p className="break-all text-xs text-muted-foreground">{email}</p>
      </div>
    </div>
  );
}

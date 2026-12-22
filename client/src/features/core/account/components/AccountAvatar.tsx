import { UserRound } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { getAccountInitials } from "../utils/profile-display";

export type AccountAvatarSize = "sm" | "md" | "lg";

interface AccountAvatarProps {
  fullName: string;

  size?: AccountAvatarSize;
}

const AVATAR_STYLES = {
  sm: {
    root: "size-8!",

    fallback: "text-sm!",
  },

  md: {
    root: "size-12!",

    fallback: "text-base!",
  },

  lg: {
    root: "size-20!",

    fallback: "text-2xl!",
  },
} as const;

export function AccountAvatar({
  fullName,

  size = "md",
}: AccountAvatarProps) {
  const initials = getAccountInitials(fullName);

  const styles = AVATAR_STYLES[size];

  return (
    <Avatar aria-hidden="true" className={styles.root}>
      <AvatarFallback
        className={`bg-primary/10! font-semibold
          text-primary! ${styles.fallback}`}
      >
        {initials || <UserRound className="size-1/2" aria-hidden="true" />}
      </AvatarFallback>
    </Avatar>
  );
}

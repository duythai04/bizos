import { Monitor, ShieldCheck, UserRound } from "lucide-react";

import { paths } from "@/routes/paths";

export const ACCOUNT_NAVIGATION = [
  {
    id: "profile",
    label: "Hồ sơ cá nhân",
    path: paths.account.profile,
    icon: UserRound,
  },
  {
    id: "security",
    label: "Bảo mật",
    path: paths.account.security,
    icon: ShieldCheck,
  },
  {
    id: "sessions",
    label: "Phiên đăng nhập",
    path: paths.account.sessions,
    icon: Monitor,
  },
] as const;

export type AccountNavigationItem = (typeof ACCOUNT_NAVIGATION)[number];

export type AccountNavigationId = AccountNavigationItem["id"];

import { ChevronDown, LoaderCircle, LogOut } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useAuthState } from "@/features/core/auth/hooks/useAuthState";

import { useLogout } from "@/features/core/auth/hooks/useLogout";

import type {
  AuthStatus,
  AuthUser,
} from "@/features/core/auth/types/auth-state.types";

import { AccountAvatar } from "./AccountAvatar";

import { AccountIdentity } from "./AccountIdentity";

import { ACCOUNT_NAVIGATION } from "../constants/account-navigation";

interface AuthenticatedAccountMenuProps {
  user: AuthUser;

  authStatus: AuthStatus;
}

function AuthenticatedAccountMenu({
  user,

  authStatus,
}: AuthenticatedAccountMenuProps) {
  const navigate = useNavigate();

  const { logout, isLoggingOut, errorMessage } = useLogout();

  const loggingOut = isLoggingOut || authStatus === "logging-out";

  const refreshing = authStatus === "refreshing";

  const logoutDisabled = loggingOut || refreshing;

  return (
    <div className="flex w-full max-w-sm flex-col items-end gap-2 sm:w-auto">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={loggingOut}
            aria-label="Menu tài khoản"
            aria-busy={loggingOut}
            className="h-12 w-full min-w-0
              justify-start gap-3 px-3
              sm:w-auto sm:max-w-72"
          >
            <AccountAvatar fullName={user.fullName} size="sm" />

            <span className="min-w-0 flex-1 truncate text-left">
              {loggingOut ? "Đang đăng xuất..." : user.fullName}
            </span>

            {loggingOut ? (
              <LoaderCircle
                className="size-4 shrink-0 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
            )}
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="w-64! max-w-[calc(100vw-2rem)] p-2"
        >
          <DropdownMenuLabel className="p-2">
            <AccountIdentity
              fullName={user.fullName}
              email={user.email}
              size="sm"
            />
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            {ACCOUNT_NAVIGATION.map((item) => {
              const Icon = item.icon;

              return (
                <DropdownMenuItem
                  key={item.id}
                  disabled={loggingOut}
                  className="cursor-pointer gap-3 px-3 py-2.5"
                  onSelect={() => {
                    if (!loggingOut) {
                      navigate(item.path);
                    }
                  }}
                >
                  <Icon className="size-4" aria-hidden="true" />

                  {item.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            disabled={logoutDisabled}
            className="cursor-pointer gap-3 px-3 py-2.5"
            onSelect={() => {
              if (!logoutDisabled) {
                void logout();
              }
            }}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {refreshing && (
        <p role="status" className="text-xs text-muted-foreground">
          Đang làm mới phiên đăng nhập...
        </p>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="w-full rounded-lg border
            border-red-200 bg-red-50 p-3
            text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}
    </div>
  );
}

export function UserAccountMenu() {
  const authState = useAuthState();

  const session = authState.session;

  if (!session) {
    return null;
  }

  const user = session.response.user;

  const identity = `${user.publicId}:${session.response.session.publicId}`;

  return (
    <AuthenticatedAccountMenu
      key={identity}
      user={user}
      authStatus={authState.status}
    />
  );
}

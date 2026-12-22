import { NavLink, useLocation } from "react-router-dom";

import { ACCOUNT_NAVIGATION } from "../constants/account-navigation";

interface AccountNavigationProps {
  disabled?: boolean;
}

function getNavigationClassName(active: boolean): string {
  const baseClassName =
    "flex h-full min-w-0 flex-col items-center " +
    "justify-center gap-1 rounded-lg px-2 py-3 " +
    "text-center text-xs font-medium leading-tight " +
    "transition-colors focus-visible:ring-2 " +
    "focus-visible:ring-inset focus-visible:ring-ring " +
    "sm:flex-row sm:gap-2 sm:px-3 sm:text-sm " +
    "lg:justify-start lg:gap-3 lg:px-4 lg:text-left";

  return active
    ? `${baseClassName} bg-primary/10 text-primary`
    : `${baseClassName} text-muted-foreground
        hover:bg-muted hover:text-foreground`;
}

export function AccountNavigation({
  disabled = false,
}: AccountNavigationProps) {
  const location = useLocation();

  return (
    <nav aria-label="Điều hướng tài khoản">
      <ul className="grid grid-cols-3 gap-1 lg:grid-cols-1">
        {ACCOUNT_NAVIGATION.map((item) => {
          const Icon = item.icon;

          const active = location.pathname === item.path;

          return (
            <li key={item.id} className="min-w-0">
              {disabled ? (
                <span
                  aria-disabled="true"
                  aria-current={active ? "page" : undefined}
                  className={`${getNavigationClassName(active)}
                    cursor-not-allowed opacity-60`}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />

                  <span className="min-w-0 break-words">{item.label}</span>
                </span>
              ) : (
                <NavLink
                  to={item.path}
                  end
                  className={({ isActive }) => getNavigationClassName(isActive)}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />

                  <span className="min-w-0 break-words">{item.label}</span>
                </NavLink>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

import { NavLink, useLocation } from "react-router-dom";

import { ACCOUNT_NAVIGATION } from "../constants/account-navigation";

interface AccountNavigationProps {
  disabled?: boolean;
}

function getNavigationClassName(active: boolean) {
  const baseClassName =
    "flex items-center gap-3 rounded-lg px-4 py-3 " +
    "text-sm font-medium transition-colors whitespace-nowrap";

  return active
    ? `${baseClassName} bg-primary/10 text-primary`
    : `${baseClassName} text-muted-foreground hover:bg-muted hover:text-foreground`;
}

export function AccountNavigation({
  disabled = false,
}: AccountNavigationProps) {
  const location = useLocation();

  return (
    <nav aria-label="Điều hướng tài khoản">
      <ul className="flex gap-2 overflow-x-auto lg:flex-col">
        {ACCOUNT_NAVIGATION.map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.id} className="shrink-0 lg:shrink">
              {disabled ? (
                <span
                  aria-disabled="true"
                  aria-current={
                    location.pathname === item.path ? "page" : undefined
                  }
                  className={`${getNavigationClassName(
                    location.pathname === item.path,
                  )} cursor-not-allowed opacity-60`}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />

                  {item.label}
                </span>
              ) : (
                <NavLink
                  to={item.path}
                  end
                  className={({ isActive }) => getNavigationClassName(isActive)}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />

                  {item.label}
                </NavLink>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

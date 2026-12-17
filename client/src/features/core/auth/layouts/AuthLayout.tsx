import type { ReactNode } from "react";

import { AuthBrandPanel } from "../components/AuthBrandPanel";
import { AuthHeader } from "../components/AuthHeader";
import { AuthFooter } from "../components/AuthFooter";
import { AuthFormContainer } from "../components/AuthFormContainer";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <div
      className="grid min-h-dvh bg-background
        lg:grid-cols-2"
    >
      <AuthBrandPanel />

      <div className="flex min-w-0 flex-col">
        <AuthHeader />

        <main
          id="main-content"
          className="flex flex-1 items-center
            justify-center px-5 py-10
            sm:px-8 lg:px-12"
        >
          <AuthFormContainer title={title} description={description}>
            {children}
          </AuthFormContainer>
        </main>

        <AuthFooter />
      </div>
    </div>
  );
}

import type { ReactNode } from "react";

interface AuthFormContainerProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthFormContainer({
  title,
  description,
  children,
}: AuthFormContainerProps) {
  return (
    <section aria-labelledby="auth-page-title" className="w-full max-w-md">
      <div className="mb-8 space-y-3">
        <h1
          id="auth-page-title"
          className="text-3xl font-bold
            tracking-tight text-foreground
            sm:text-4xl"
        >
          {title}
        </h1>

        <p
          className="text-sm leading-relaxed
            text-muted-foreground sm:text-base"
        >
          {description}
        </p>
      </div>

      {children}
    </section>
  );
}

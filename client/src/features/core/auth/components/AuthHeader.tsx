import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { BrandLogo } from "@/components/brand";
import { paths } from "@/routes/paths";

export function AuthHeader() {
  return (
    <header
      className="flex items-center justify-between
        gap-4 px-5 py-6 sm:px-8 lg:px-10"
    >
      <Link
        to={paths.home}
        aria-label="BizOS - Trang chủ"
        className="lg:hidden"
      >
        <BrandLogo size="sm" />
      </Link>

      <Link
        to={paths.home}
        className="ml-auto inline-flex items-center
          gap-2 rounded-md text-sm font-medium
          text-muted-foreground transition-colors
          hover:text-foreground
          focus-visible:outline-2
          focus-visible:outline-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />

        <span>Trang chủ</span>
      </Link>
    </header>
  );
}

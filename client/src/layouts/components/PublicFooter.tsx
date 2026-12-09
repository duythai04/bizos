import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/brand";
import { Container } from "@/components/common";
import { siteConfig } from "@/config/site";
import { paths } from "@/routes/paths";

export function PublicFooter() {
  return (
    <footer className="border-t bg-background">
      <Container>
        <div className="grid gap-10 py-14 md:grid-cols-3">
          <div className="space-y-5">
            <Link to="/">
              <BrandLogo />
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Sản phẩm</h3>

            <Link
              to={paths.products.coffee}
              className="block text-sm text-muted-foreground hover:text-brand"
            >
              BizCoffee
            </Link>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Nền tảng</h3>

            <a
              href="/#about"
              className="block text-sm text-muted-foreground hover:text-brand"
            >
              Về BizOS
            </a>

            <a
              href="/#features"
              className="block text-sm text-muted-foreground hover:text-brand"
            >
              Tính năng
            </a>

            <Link
              to={paths.pricing}
              className="block text-sm text-muted-foreground hover:text-brand"
            >
              Bảng giá
            </Link>

            <a
              href="/#solutions"
              className="block text-sm text-muted-foreground hover:text-brand"
            >
              Giải pháp kinh doanh
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} BizOS. All rights reserved.</p>

          <p>Business Operating System</p>
        </div>
      </Container>
    </footer>
  );
}

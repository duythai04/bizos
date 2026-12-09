import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { Container } from "@/components/common";
import { Button } from "@/components/ui/button";

const navigation = [
  {
    label: "Sản phẩm",
    href: "/#products",
  },
  {
    label: "Tính năng",
    href: "/#features",
  },
  {
    label: "Giải pháp",
    href: "/#solutions",
  },
  {
    label: "Bảng giá",
    href: "/pricing",
  },
  {
    label: "Về BizOS",
    href: "/#about",
  },
];

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
      <Container>
        <div className="flex h-20 items-center justify-between">
          <Link to="/" aria-label="BizOS - Trang chủ">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-brand"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Button asChild size="lg">
              <a href="/#products">Khám phá sản phẩm</a>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            className="space-y-2 border-t py-5 md:hidden"
          >
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-4 py-3 text-sm font-medium hover:bg-accent"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </Container>
    </header>
  );
}

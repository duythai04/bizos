import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X, BookOpen, LifeBuoy, Globe, Sparkles, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { paths } from "@/routes/paths";
import { mainNav } from "@/features/platform/home/data/navigation";
import { ecosystemProducts, productGroups } from "@/features/platform/home/data/products";

function TopBar() {
  return (
    <div className="hidden bg-coffee-dark text-[13px] text-emerald-50 md:block">
      <div className="container-page flex h-9 items-center justify-between gap-4">
        <p className="flex items-center gap-2 truncate">
          <Sparkles className="size-3.5 text-emerald-300" aria-hidden="true" />
          BizCoffee đang trong giai đoạn phát triển – sản phẩm đầu tiên của hệ sinh thái BizOS.
          <Link to={paths.products.coffee} className="font-semibold text-emerald-300 hover:underline">
            Tìm hiểu thêm
          </Link>
        </p>
        <div className="flex shrink-0 items-center gap-5">
          <Link to="/#bat-dau" className="flex items-center gap-1.5 hover:text-white">
            <BookOpen className="size-3.5" aria-hidden="true" /> Hướng dẫn
          </Link>
          <Link to="/#ho-tro" className="flex items-center gap-1.5 hover:text-white">
            <LifeBuoy className="size-3.5" aria-hidden="true" /> Trung tâm hỗ trợ
          </Link>
          <span className="flex items-center gap-1.5" title="Hiện hỗ trợ tiếng Việt">
            <Globe className="size-3.5" aria-hidden="true" /> Tiếng Việt
          </span>
        </div>
      </div>
    </div>
  );
}

function ProductMegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const featured = ecosystemProducts[0];
  return (
    <div className="grid gap-6 p-6 lg:grid-cols-[1.1fr_2fr]">
      <Link
        to={paths.products.coffee}
        onClick={onNavigate}
        className="group relative flex flex-col justify-end overflow-hidden rounded-xl bg-coffee-dark p-5 text-white"
      >
        <img src={featured.image} alt="" className="absolute inset-0 size-full object-cover opacity-45 transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-coffee-dark via-coffee-dark/40 to-transparent" />
        <div className="relative">
          <span className="rounded-full bg-emerald-400/90 px-2 py-0.5 text-[11px] font-semibold text-emerald-950">Sản phẩm trọng tâm</span>
          <p className="mt-3 text-lg font-bold">BizCoffee</p>
          <p className="mt-1 text-sm text-white/80">Phần mềm quản lý quán cà phê, trà sữa và đồ uống mang đi.</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-300">
            Khám phá BizCoffee <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {productGroups.map((group) => (
          <div key={group}>
            <p className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">{group}</p>
            <ul className="space-y-1">
              {ecosystemProducts
                .filter((p) => p.group === group)
                .map((p) => {
                  const content = (
                    <>
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", p.status === "active" ? "bg-brand text-white" : "bg-muted text-slate-600")}>
                        <p.icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                          {p.name}
                          <span className={cn("rounded px-1.5 py-px text-[10px] font-semibold", p.status === "active" ? "bg-brand-light text-brand" : "bg-slate-100 text-slate-600")}>
                            {p.status === "active" ? "Đang phát triển" : "Trong lộ trình"}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-slate-600">{p.short}</span>
                      </span>
                    </>
                  );
                  return (
                    <li key={p.id}>
                      {p.href ? (
                        <Link to={p.href} onClick={onNavigate} className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-brand-light">
                          {content}
                        </Link>
                      ) : (
                        <Link to="/#he-sinh-thai" onClick={onNavigate} className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-muted">
                          {content}
                        </Link>
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PublicHeader() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const [lastKey, setLastKey] = useState(location.key);
  if (lastKey !== location.key) {
    setLastKey(location.key);
    setMegaOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!megaOpen) return;
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [megaOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    if (mobileOpen) document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <>
      <TopBar />
      <header className={cn("sticky top-0 z-50 border-b bg-background/95 backdrop-blur transition-shadow", scrolled ? "border-border shadow-sm" : "border-transparent")}>
        <div className="container-page flex h-16 items-center gap-6 lg:h-[72px]">
          <Link to={paths.home} aria-label="BizOS - Trang chủ">
            <BrandLogo size="sm" />
          </Link>
          <nav aria-label="Điều hướng chính" className="hidden flex-1 items-center gap-1 lg:flex">
            <div ref={megaRef} className="relative">
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-controls="mega-products"
                onClick={() => setMegaOpen((v) => !v)}
                className={cn("flex items-center gap-1 rounded-lg px-3 py-2 text-[15px] font-medium text-foreground hover:bg-muted", megaOpen && "bg-muted")}
              >
                Sản phẩm
                <ChevronDown className={cn("size-4 transition-transform", megaOpen && "rotate-180")} aria-hidden="true" />
              </button>
              <div
                id="mega-products"
                hidden={!megaOpen}
                className="animate-fade-up absolute top-full left-0 mt-3 w-[min(880px,calc(100vw-4rem))] rounded-2xl border border-border bg-white shadow-2xl shadow-slate-900/10"
              >
                <ProductMegaMenu onNavigate={() => setMegaOpen(false)} />
              </div>
            </div>
            {mainNav.map((item) =>
              item.href.startsWith("/#") ? (
                <Link key={item.label} to={item.href} className="rounded-lg px-3 py-2 text-[15px] font-medium text-foreground hover:bg-muted">
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.href}
                  className={({ isActive }) => cn("rounded-lg px-3 py-2 text-[15px] font-medium hover:bg-muted", isActive ? "text-brand" : "text-foreground")}
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>
          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <Button variant="ghost" className="h-10 px-4 text-sm font-semibold" asChild>
              <Link to={paths.auth.login}>Đăng nhập</Link>
            </Button>
            <Button className="h-10 px-5 text-sm font-semibold" asChild>
              <Link to={paths.auth.register}>Đăng ký</Link>
            </Button>
          </div>
          <button
            type="button"
            className="ml-auto grid size-11 place-items-center rounded-lg text-foreground hover:bg-muted lg:hidden"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div id="mobile-navigation" className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto border-t border-border bg-white lg:hidden">
            <nav aria-label="Điều hướng di động" className="container-page space-y-6 py-6">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">Sản phẩm</p>
                <ul className="grid gap-1 sm:grid-cols-2">
                  {ecosystemProducts.map((p) => (
                    <li key={p.id}>
                      <Link to={p.href ?? "/#he-sinh-thai"} className="flex items-center gap-3 rounded-lg p-2.5 hover:bg-muted">
                        <span className={cn("grid size-9 place-items-center rounded-lg", p.status === "active" ? "bg-brand text-white" : "bg-muted text-slate-600")}>
                          <p.icon className="size-4" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-foreground">{p.name}</span>
                          <span className="text-xs text-slate-600">{p.status === "active" ? "Đang phát triển" : "Trong lộ trình"}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <ul className="divide-y divide-border border-y border-border">
                {mainNav.map((item) => (
                  <li key={item.label}>
                    <Link to={item.href} className="flex items-center justify-between py-3.5 text-base font-medium text-foreground">
                      {item.label} <ArrowRight className="size-4 text-slate-400" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button variant="outline" className="h-12 text-base font-semibold" asChild>
                  <Link to={paths.auth.login}>Đăng nhập</Link>
                </Button>
                <Button className="h-12 text-base font-semibold" asChild>
                  <Link to={paths.auth.register}>Đăng ký</Link>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

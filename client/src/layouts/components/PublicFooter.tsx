import { Link } from "react-router-dom";
import { Globe } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { siteConfig } from "@/config/site";
import { paths } from "@/routes/paths";
import { footerNav } from "@/features/platform/home/data/navigation";
import { ecosystemProducts } from "@/features/platform/home/data/products";

const currentYear = new Date().getFullYear();

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string; note?: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.href} className="text-sm text-slate-300 transition-colors hover:text-white">
              {l.label}
              {l.note && <span className="ml-1.5 text-xs text-slate-400">{l.note}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PublicFooter() {
  const productLinks = ecosystemProducts.map((p) => ({
    label: p.name,
    href: p.href ?? "/#he-sinh-thai",
    note: p.status === "roadmap" ? "· Lộ trình" : undefined,
  }));

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <Link to={paths.home} aria-label="BizOS - Trang chủ">
            <BrandLogo size="sm" inverted />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">{siteConfig.description}</p>
          <p className="mt-4 text-sm font-semibold text-emerald-300">Một nền tảng – Mọi hoạt động kinh doanh.</p>
        </div>
        <FooterColumn title="Sản phẩm" links={productLinks} />
        <FooterColumn title="Giải pháp" links={footerNav.solutions} />
        <FooterColumn title="Tài nguyên" links={footerNav.resources} />
        <FooterColumn title="Công ty" links={footerNav.company} />
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} BizOS. Sản phẩm đang trong giai đoạn phát triển.</p>
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <Globe className="size-4" aria-hidden="true" /> Tiếng Việt
            </span>
            <span>Chính sách và điều khoản sẽ được công bố khi phát hành chính thức</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

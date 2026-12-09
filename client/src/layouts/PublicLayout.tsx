import { Outlet } from "react-router-dom";
import { PublicHeader } from "./components/PublicHeader";
import { PublicFooter } from "./components/PublicFooter";

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-lg bg-brand px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Chuyển đến nội dung chính
      </a>

      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}

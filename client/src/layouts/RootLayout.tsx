import { Outlet } from "react-router-dom";
import { ScrollToTop } from "@/components/common/ScrollToTop";

export function RootLayout() {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  );
}

import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";

export function ForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md space-y-6 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-muted">
          <ShieldAlert className="size-10 text-muted-foreground" />
        </div>

        <h1 className="text-7xl font-bold tracking-tight">403</h1>

        <h2 className="text-2xl font-semibold">Không có quyền truy cậpx</h2>

        <p className="text-muted-foreground">
          Bạn không có quyền truy cập vào tài nguyên này.
        </p>

        <Button asChild>
          <Link to={paths.home}>Quay về trang chủ</Link>
        </Button>
      </div>
    </main>
  );
}

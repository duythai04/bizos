import { Link } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md space-y-6 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-muted">
          <SearchX className="size-10 text-muted-foreground" />
        </div>

        <h1 className="text-7xl font-bold tracking-tight">404</h1>

        <h2 className="text-2xl font-semibold">Không tìm thấy trang</h2>

        <p className="text-muted-foreground">
          Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
        </p>

        <Button asChild>
          <Link to={paths.home}>
            <ArrowLeft className="mr-2 size-4" />
            Quay về trang chủ
          </Link>
        </Button>
      </div>
    </main>
  );
}

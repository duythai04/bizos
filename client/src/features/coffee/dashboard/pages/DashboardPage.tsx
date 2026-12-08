import { Link } from "react-router-dom";
import { Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { paths } from "@/routes/paths";

export function DashboardPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
      <div className="space-y-6 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Coffee className="size-10" />
        </div>

        <Badge variant="secondary">Development</Badge>

        <h1 className="text-4xl font-bold">BizCoffee Dashboard</h1>

        <p className="text-muted-foreground">
          Hệ thống quản lý quán cà phê thông minh
        </p>

        <Button asChild>
          <Link to={paths.home}>Quay về trang chủ</Link>
        </Button>
      </div>
    </main>
  );
}

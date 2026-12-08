import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { paths } from "@/routes/paths";

export function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Đăng ký BizOS</CardTitle>

          <CardDescription>
            Chức năng đăng ký đang được phát triển
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Button asChild className="w-full">
            <Link to={paths.auth.login}>Đăng nhập</Link>
          </Button>

          <Button asChild variant="outline" className="w-full">
            <Link to={paths.home}>Quay về trang chủ</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

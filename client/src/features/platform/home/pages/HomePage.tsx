import { useState } from "react";
import { Coffee, CheckCircle2, ArrowRight, Layers3 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

function HomePage() {
  const [businessName, setBusinessName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const technologies = [
    "React",
    "TypeScript",
    "Vite",
    "Tailwind CSS v4",
    "shadcn/ui",
    "Lucide React",
  ];

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-6 py-12">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Layers3 className="size-8" />
          </div>

          <h1 className="text-5xl font-bold tracking-tight">BizOS</h1>

          <p className="mt-3 text-muted-foreground">
            Nền tảng quản lý doanh nghiệp thông minh
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Coffee className="size-8" />
              <Badge variant="secondary">Development</Badge>
            </div>

            <CardTitle className="mt-4 text-2xl">BizCoffee</CardTitle>

            <CardDescription>Hệ thống quản lý quán cà phê</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="business-name">Tên doanh nghiệp</Label>

              <Input
                id="business-name"
                placeholder="Nhập tên quán cà phê"
                value={businessName}
                onChange={(event) => {
                  setBusinessName(event.target.value);
                  setSubmitted(false);
                }}
              />
            </div>

            <Separator />

            <div className="space-y-3">
              {technologies.map((technology) => (
                <div
                  key={technology}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm font-medium">{technology}</span>

                  <CheckCircle2 className="size-5 text-emerald-600" />
                </div>
              ))}
            </div>

            {submitted && (
              <p
                role="status"
                className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
              >
                Kiểm thử thành công: {businessName}
              </p>
            )}
          </CardContent>

          <CardFooter>
            <Button
              className="w-full"
              disabled={!businessName.trim()}
              onClick={() => setSubmitted(true)}
            >
              Kiểm tra hệ thống
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          BizOS Platform · Frontend Foundation
        </p>
      </div>
    </main>
  );
}

export default HomePage;

import { Monitor, Laptop, Tablet, Smartphone, CreditCard, ChefHat, Globe } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { Reveal } from "@/components/common/Reveal";
import { LaptopFrame, MonitorFrame, PhoneFrame, PosFrame, TabletFrame } from "../components/mockups/DeviceFrames";
import { BarDisplayScreen, DashboardScreen, FloorPlanScreen, PhoneReportScreen, PosScreen } from "../components/mockups/Screens";

const devices = [
  { icon: Monitor, name: "Máy tính để bàn", use: "Quản trị, báo cáo" },
  { icon: Laptop, name: "Laptop", use: "Chủ quán, kế toán" },
  { icon: CreditCard, name: "Máy POS", use: "Thu ngân" },
  { icon: Tablet, name: "Máy tính bảng", use: "Order tại bàn" },
  { icon: Smartphone, name: "Điện thoại", use: "Theo dõi từ xa" },
  { icon: ChefHat, name: "Màn hình pha chế", use: "Quầy bar" },
];

export function MultiDeviceSection() {
  return (
    <section aria-labelledby="device-title" className="section-landing overflow-hidden bg-gradient-to-b from-muted to-white">
      <div className="container-page">
        <SectionHeading id="device-title" eyebrow="Đa thiết bị" title="Một tài khoản, dùng trên mọi thiết bị tại quán" lead="BizOS là ứng dụng web responsive – mở bằng trình duyệt, không cần cài đặt. Ứng dụng native cho di động đang được cân nhắc trong lộ trình." />
        <Reveal className="relative mx-auto mt-14 aspect-[16/10] max-w-5xl max-md:aspect-[4/5]">
          <MonitorFrame className="absolute top-0 left-[4%] w-[52%] max-md:left-0 max-md:w-[78%]">
            <DashboardScreen />
          </MonitorFrame>
          <LaptopFrame className="absolute top-[10%] right-[4%] w-[44%] max-md:top-[30%] max-md:right-0 max-md:w-[72%]">
            <BarDisplayScreen />
          </LaptopFrame>
          <TabletFrame className="absolute bottom-[2%] left-0 w-[34%] max-md:bottom-[14%] max-md:w-[60%]">
            <FloorPlanScreen />
          </TabletFrame>
          <PosFrame className="absolute bottom-0 left-[38%] w-[32%] max-md:left-auto max-md:right-[2%] max-md:bottom-0 max-md:w-[56%]">
            <PosScreen compact />
          </PosFrame>
          <PhoneFrame className="absolute right-[8%] bottom-[0%] w-[15%] max-md:right-auto max-md:left-[2%] max-md:bottom-0 max-md:w-[30%]">
            <PhoneReportScreen />
          </PhoneFrame>
        </Reveal>
        <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {devices.map((d) => (
            <li key={d.name} className="rounded-xl border border-border bg-white p-4 text-center">
              <d.icon className="mx-auto size-6 text-brand" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-foreground">{d.name}</p>
              <p className="text-xs">{d.use}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex items-center justify-center gap-2 text-sm"><Globe className="size-4 text-brand" aria-hidden="true" /> Chạy trên trình duyệt hiện đại: Chrome, Edge, Safari, Firefox.</p>
      </div>
    </section>
  );
}

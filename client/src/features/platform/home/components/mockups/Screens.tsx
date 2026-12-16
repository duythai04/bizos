import { useId } from "react";
import { Search, Bell, TrendingUp, ShoppingCart, Users, Coffee, Clock, AlertTriangle, CheckCircle2, Plus, Minus, Star, LayoutGrid, Package, BarChart3, Settings, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency as formatVnd } from "@/utils/currency";
import { demoDrinks, demoTables, ingredients, demoCustomers, type TableStatus } from "../../data/demo";

export function BarChart({ values, className, highlight }: { values: number[]; className?: string; highlight?: number }) {
  const max = Math.max(...values);
  return (
    <div className={cn("flex h-full items-end gap-[6%]", className)} aria-hidden="true">
      {values.map((v, i) => (
        <span
          key={i}
          className={cn("flex-1 rounded-t-sm transition-all duration-500", i === (highlight ?? values.length - 1) ? "bg-brand" : "bg-emerald-200")}
          style={{ height: `${(v / max) * 100}%` }}
        />
      ))}
    </div>
  );
}

export function AreaChart({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values) * 0.8;
  const id = useId();
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${40 - ((v - min) / (max - min)) * 36}`);
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={cn("h-full w-full", className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#10b981" stopOpacity="0.35" />
          <stop offset="1" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,40 ${pts.join(" ")} 100,40`} fill={`url(#${id})`} />
      <polyline points={pts.join(" ")} fill="none" stroke="#047857" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Sidebar({ active }: { active: number }) {
  const icons = [LayoutGrid, ShoppingCart, Coffee, Package, Users, BarChart3, Settings];
  return (
    <div className="flex w-9 shrink-0 flex-col items-center gap-2 bg-slate-900 py-3" aria-hidden="true">
      <span className="mb-1 grid size-5 place-items-center rounded bg-brand text-[8px] font-bold text-white">B</span>
      {icons.map((I, i) => (
        <span key={i} className={cn("grid size-6 place-items-center rounded-md", i === active ? "bg-white/15 text-emerald-300" : "text-slate-500")}>
          <I className="size-3" />
        </span>
      ))}
    </div>
  );
}

export function DashboardScreen({ className }: { className?: string }) {
  const kpis = [
    { label: "Doanh thu hôm nay", value: "8.420.000đ", icon: TrendingUp },
    { label: "Đơn hàng", value: "214", icon: Receipt },
    { label: "Khách hàng", value: "187", icon: Users },
    { label: "Ly đã bán", value: "356", icon: Coffee },
  ];
  return (
    <div className={cn("flex bg-slate-50 text-[10px]", className)}>
      <Sidebar active={0} />
      <div className="min-w-0 flex-1 p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-foreground">Tổng quan</p>
            <p className="text-[9px] text-slate-500">Chi nhánh Quận 1 · Dữ liệu minh họa</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex items-center gap-1 rounded-md bg-white px-2 py-1 text-slate-400 ring-1 ring-slate-200">
              <Search className="size-2.5" /> Tìm kiếm
            </span>
            <Bell className="size-3 text-slate-400" />
          </div>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-lg bg-white p-2 ring-1 ring-slate-200">
              <k.icon className="size-3 text-brand" />
              <p className="mt-1 truncate text-[8.5px] text-slate-500">{k.label}</p>
              <p className="text-[11px] font-bold text-foreground">{k.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-5 gap-2">
          <div className="col-span-3 rounded-lg bg-white p-2 ring-1 ring-slate-200">
            <p className="font-semibold text-foreground">Doanh thu theo giờ</p>
            <div className="mt-2 h-20">
              <BarChart values={[3, 6, 9, 7, 5, 6, 10, 12, 8, 6, 9, 11]} highlight={7} />
            </div>
          </div>
          <div className="col-span-2 rounded-lg bg-white p-2 ring-1 ring-slate-200">
            <p className="font-semibold text-foreground">Bán chạy</p>
            <ul className="mt-1.5 space-y-1.5">
              {demoDrinks.slice(0, 4).map((d, i) => (
                <li key={d.id} className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: d.color }} />
                  <span className="flex-1 truncate">{d.name}</span>
                  <span className="text-slate-500">{48 - i * 9}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PosScreen({ className, compact }: { className?: string; compact?: boolean }) {
  const cart = [
    { d: demoDrinks[0], qty: 2, note: "Ít đá" },
    { d: demoDrinks[5], qty: 1, note: "Size L" },
    { d: demoDrinks[10], qty: 1, note: "" },
  ];
  const total = cart.reduce((s, c) => s + c.d.price * c.qty, 0);
  return (
    <div className={cn("flex bg-slate-50 text-[10px]", className)}>
      <div className="min-w-0 flex-1 p-2.5">
        <div className="flex gap-1.5">
          {["Cà phê", "Trà", "Đá xay", "Bánh"].map((c, i) => (
            <span key={c} className={cn("rounded-full px-2 py-0.5", i === 0 ? "bg-brand text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>
              {c}
            </span>
          ))}
        </div>
        <div className={cn("mt-2 grid gap-1.5", compact ? "grid-cols-3" : "grid-cols-4")}>
          {demoDrinks.slice(0, compact ? 6 : 8).map((d) => (
            <div key={d.id} className="rounded-md bg-white p-1.5 ring-1 ring-slate-200">
              <div className="grid h-7 place-items-center rounded" style={{ background: `${d.color}22` }}>
                <Coffee className="size-3.5" style={{ color: d.color }} />
              </div>
              <p className="mt-1 truncate text-[8.5px] font-medium text-foreground">{d.name}</p>
              <p className="text-[8.5px] text-brand">{formatVnd(d.price)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex w-[38%] shrink-0 flex-col border-l border-slate-200 bg-white p-2.5">
        <p className="font-bold text-foreground">Đơn #A-1024</p>
        <ul className="mt-1.5 flex-1 space-y-1.5">
          {cart.map((c) => (
            <li key={c.d.id} className="flex justify-between gap-1">
              <span className="min-w-0">
                <span className="block truncate font-medium text-foreground">
                  {c.qty}× {c.d.name}
                </span>
                {c.note && <span className="text-[8.5px] text-slate-500">{c.note}</span>}
              </span>
              <span className="shrink-0">{formatVnd(c.d.price * c.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-dashed border-slate-200 pt-1.5 font-bold text-foreground">
          <span>Tổng</span>
          <span>{formatVnd(total)}</span>
        </div>
        <span className="mt-1.5 rounded-md bg-brand py-1 text-center font-semibold text-white">Thanh toán</span>
      </div>
    </div>
  );
}

const tableStyle: Record<TableStatus, string> = {
  free: "bg-white text-slate-600 ring-slate-200",
  serving: "bg-brand text-white ring-brand",
  reserved: "bg-amber-100 text-amber-800 ring-amber-300",
};

export function FloorPlanScreen({ className }: { className?: string }) {
  return (
    <div className={cn("bg-cream p-3 text-[10px]", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-foreground">Sơ đồ bàn</p>
        <div className="flex gap-2 text-[8.5px]">
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-white ring-1 ring-slate-300" />Trống</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-brand" />Phục vụ</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-amber-300" />Đặt trước</span>
        </div>
      </div>
      {(["Trong nhà", "Sân vườn"] as const).map((zone) => (
        <div key={zone} className="mt-2">
          <p className="mb-1 text-[9px] font-semibold text-coffee">{zone}</p>
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {demoTables
              .filter((t) => t.zone === zone)
              .map((t) => (
                <div key={t.id} className={cn("rounded-lg p-1.5 text-center ring-1", tableStyle[t.status])}>
                  <p className="font-bold">{t.name}</p>
                  <p className="text-[8px] opacity-80">{t.minutes ? `${t.minutes} phút` : `${t.seats} ghế`}</p>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BarDisplayScreen({ className }: { className?: string }) {
  const tickets = [
    { id: "#1021", where: "Bàn B03", wait: 6, items: ["2× Cà phê sữa đá · ít đá", "1× Trà đào cam sả · L"], state: "late" },
    { id: "#1022", where: "Mang đi", wait: 3, items: ["1× Latte nóng · sữa yến mạch"], state: "doing" },
    { id: "#1023", where: "Bàn S02", wait: 1, items: ["1× Matcha đá xay", "1× Croissant bơ"], state: "new" },
  ];
  return (
    <div className={cn("bg-slate-900 p-2.5 text-[10px] text-slate-200", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-white">Màn hình pha chế</p>
        <span className="flex items-center gap-1 text-[9px] text-emerald-300"><i className="size-1.5 rounded-full bg-emerald-400" />3 đơn đang chờ</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {tickets.map((t) => (
          <div key={t.id} className={cn("rounded-lg bg-slate-800 p-1.5 ring-1", t.state === "late" ? "ring-red-400/70" : t.state === "doing" ? "ring-amber-400/70" : "ring-slate-600")}>
            <div className="flex justify-between font-bold text-white">
              <span>{t.id}</span>
              <span className={cn("flex items-center gap-0.5", t.state === "late" ? "text-red-300" : "text-slate-400")}>
                <Clock className="size-2.5" />
                {t.wait}′
              </span>
            </div>
            <p className="text-[8.5px] text-slate-400">{t.where}</p>
            <ul className="mt-1 space-y-0.5">
              {t.items.map((i) => (
                <li key={i} className="text-[8.5px] leading-tight">{i}</li>
              ))}
            </ul>
            <span className={cn("mt-1.5 block rounded py-0.5 text-center text-[8.5px] font-semibold", t.state === "new" ? "bg-slate-700" : "bg-emerald-600 text-white")}>
              {t.state === "new" ? "Bắt đầu" : "Hoàn thành"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MenuScreen({ className }: { className?: string }) {
  return (
    <div className={cn("bg-white p-3 text-[10px]", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-foreground">Thực đơn · 32 món</p>
        <span className="flex items-center gap-1 rounded-md bg-brand px-2 py-0.5 text-white"><Plus className="size-2.5" />Thêm món</span>
      </div>
      <table className="mt-2 w-full text-left">
        <thead className="text-[8.5px] text-slate-500">
          <tr><th className="py-1 font-medium">Món</th><th className="font-medium">Size</th><th className="font-medium">Giá</th><th className="font-medium">Trạng thái</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {demoDrinks.slice(0, 6).map((d, i) => (
            <tr key={d.id}>
              <td className="py-1.5 font-medium text-foreground"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: d.color }} />{d.name}</td>
              <td className="text-slate-500">{d.category === "Bánh" ? "–" : "M · L"}</td>
              <td>{formatVnd(d.price)}</td>
              <td>
                <span className={cn("rounded px-1.5 py-px text-[8px]", i === 4 ? "bg-slate-100 text-slate-500" : "bg-brand-light text-brand")}>{i === 4 ? "Tạm hết" : "Đang bán"}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InventoryScreen({ className }: { className?: string }) {
  return (
    <div className={cn("bg-white p-3 text-[10px]", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-foreground">Tồn kho nguyên liệu</p>
        <span className="flex items-center gap-1 rounded bg-red-50 px-1.5 py-0.5 text-[8.5px] text-red-600"><AlertTriangle className="size-2.5" />2 sắp hết</span>
      </div>
      <ul className="mt-2 space-y-2">
        {ingredients.map((g) => {
          const pct = Math.min(100, (g.stock / g.max) * 100);
          const low = g.stock < g.min;
          return (
            <li key={g.name}>
              <div className="flex justify-between">
                <span className="font-medium text-foreground">{g.name}</span>
                <span className={low ? "font-semibold text-red-600" : "text-slate-500"}>{g.stock} {g.unit}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                <div className={cn("h-full rounded-full", low ? "bg-red-400" : "bg-brand-accent")} style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function CustomerScreen({ className }: { className?: string }) {
  return (
    <div className={cn("bg-white p-3 text-[10px]", className)}>
      <p className="text-[11px] font-bold text-foreground">Khách hàng thân thiết</p>
      <ul className="mt-2 divide-y divide-slate-100">
        {demoCustomers.map((c) => (
          <li key={c.name} className="flex items-center gap-2 py-1.5">
            <span className="grid size-6 place-items-center rounded-full bg-brand-light text-[9px] font-bold text-brand">{c.name.split(" ").pop()?.[0]}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-foreground">{c.name}</span>
              <span className="text-[8.5px] text-slate-500">{c.visits} lượt · {c.last}</span>
            </span>
            <span className="flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-px text-[8.5px] text-amber-800"><Star className="size-2.5" />{c.tier}</span>
            <span className="w-12 text-right font-semibold text-foreground">{c.points}đ</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StaffScreen({ className }: { className?: string }) {
  const shifts = [
    { name: "Thu ngân · Linh", role: "Ca sáng", from: 0, to: 45 },
    { name: "Pha chế · Tùng", role: "Ca sáng", from: 0, to: 50 },
    { name: "Phục vụ · Vy", role: "Ca chiều", from: 40, to: 85 },
    { name: "Pha chế · Nam", role: "Ca tối", from: 55, to: 100 },
  ];
  return (
    <div className={cn("bg-white p-3 text-[10px]", className)}>
      <p className="text-[11px] font-bold text-foreground">Lịch ca hôm nay</p>
      <div className="mt-1 flex justify-between text-[8px] text-slate-400"><span>7:00</span><span>12:00</span><span>17:00</span><span>22:00</span></div>
      <ul className="mt-1 space-y-1.5">
        {shifts.map((s) => (
          <li key={s.name}>
            <p className="text-[8.5px] text-slate-600">{s.name}</p>
            <div className="relative h-3 rounded bg-slate-100">
              <div className="absolute inset-y-0 rounded bg-emerald-300" style={{ left: `${s.from}%`, width: `${s.to - s.from}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PhoneReportScreen({ className }: { className?: string }) {
  return (
    <div className={cn("bg-slate-50 px-3 pt-7 pb-4 text-[10px]", className)}>
      <p className="text-[9px] text-slate-500">Xin chào, chủ quán</p>
      <p className="text-[12px] font-bold text-foreground">Báo cáo hôm nay</p>
      <div className="mt-2 rounded-xl bg-brand p-2.5 text-white">
        <p className="text-[8.5px] text-emerald-100">Doanh thu (minh họa)</p>
        <p className="text-[14px] font-bold">8.420.000đ</p>
        <div className="mt-1.5 h-8">
          <AreaChart values={[3, 5, 4, 7, 6, 9, 8, 11]} className="[&_polyline]:stroke-white" />
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200"><p className="text-[8px] text-slate-500">Đơn hàng</p><p className="font-bold text-foreground">214</p></div>
        <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200"><p className="text-[8px] text-slate-500">TB/đơn</p><p className="font-bold text-foreground">39.300đ</p></div>
      </div>
      <div className="mt-2 rounded-lg bg-white p-2 ring-1 ring-slate-200">
        <p className="text-[8.5px] font-semibold text-foreground">Khung giờ đông khách</p>
        <div className="mt-1 h-10"><BarChart values={[2, 4, 8, 5, 3, 6, 9, 4]} highlight={6} /></div>
      </div>
    </div>
  );
}

export function QrMenuScreen({ className, step = 0 }: { className?: string; step?: number }) {
  return (
    <div className={cn("bg-cream px-3 pt-7 pb-4 text-[10px]", className)}>
      <p className="text-[9px] text-coffee">Bàn S02 · Gọi món tại bàn</p>
      <p className="text-[12px] font-bold text-foreground">Thực đơn</p>
      <ul className="mt-2 space-y-1.5">
        {demoDrinks.slice(0, 4).map((d, i) => (
          <li key={d.id} className="flex items-center gap-2 rounded-lg bg-white p-1.5 ring-1 ring-beige">
            <span className="grid size-7 place-items-center rounded-md" style={{ background: `${d.color}22` }}>
              <Coffee className="size-3.5" style={{ color: d.color }} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-foreground">{d.name}</span>
              <span className="text-brand">{formatVnd(d.price)}</span>
            </span>
            {step >= 1 && i < 2 ? (
              <span className="flex items-center gap-1"><Minus className="size-2.5" />1<Plus className="size-2.5" /></span>
            ) : (
              <span className="grid size-5 place-items-center rounded-full bg-brand text-white"><Plus className="size-3" /></span>
            )}
          </li>
        ))}
      </ul>
      <span className={cn("mt-2.5 flex items-center justify-center gap-1 rounded-lg py-1.5 font-semibold text-white", step >= 2 ? "bg-emerald-600" : "bg-coffee")}>
        {step >= 2 ? <><CheckCircle2 className="size-3" />Đã gửi đến quầy</> : "Gửi yêu cầu gọi món · 2 món"}
      </span>
    </div>
  );
}

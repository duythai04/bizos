import { useMemo, useState, type JSX, type KeyboardEvent } from "react";
import { LayoutDashboard, ShoppingCart, LayoutGrid, BookOpen, Package, Users, BarChart3, Plus, Minus, Trash2, Search, RotateCcw, Info, type LucideIcon } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { cn } from "@/lib/utils";
import { formatCurrency as formatVnd } from "@/utils/currency";
import { BrowserFrame } from "../components/mockups/DeviceFrames";
import { AreaChart, BarChart } from "../components/mockups/Screens";
import { demoBranches, demoCategories, demoCustomers, demoDrinks, demoTables, ingredients, revenueSeries, type BranchId, type DemoTable, type ReportRange, type TableStatus } from "../data/demo";
import { useDemoCart, type DemoOrderStatus } from "../hooks/useDemoCart";

type TabId = "dashboard" | "pos" | "tables" | "menu" | "inventory" | "customers" | "reports";
const tabs: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "pos", label: "POS", icon: ShoppingCart },
  { id: "tables", label: "Quản lý bàn", icon: LayoutGrid },
  { id: "menu", label: "Menu", icon: BookOpen },
  { id: "inventory", label: "Kho hàng", icon: Package },
  { id: "customers", label: "Khách hàng", icon: Users },
  { id: "reports", label: "Báo cáo", icon: BarChart3 },
];

const rangeLabel: Record<ReportRange, string> = { today: "Hôm nay", "7d": "7 ngày", "30d": "30 ngày" };

function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; name: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground">
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </label>
  );
}

function RangeTabs({ value, onChange }: { value: ReportRange; onChange: (r: ReportRange) => void }) {
  return (
    <div className="inline-flex rounded-lg bg-muted p-1 ring-1 ring-border" role="group" aria-label="Khoảng thời gian">
      {(Object.keys(rangeLabel) as ReportRange[]).map((r) => (
        <button key={r} type="button" aria-pressed={value === r} onClick={() => onChange(r)} className={cn("rounded-md px-3 py-1.5 text-sm font-medium", value === r ? "bg-white text-brand shadow-sm" : "text-slate-600")}>{rangeLabel[r]}</button>
      ))}
    </div>
  );
}

function DashboardTab() {
  const [branch, setBranch] = useState<BranchId>("all");
  const [range, setRange] = useState<ReportRange>("7d");
  const series = revenueSeries[branch][range];
  const total = series.reduce((a, b) => a + b, 0) * (range === "today" ? 100 : 1000);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select label="Chi nhánh" value={branch} options={demoBranches.map((b) => ({ id: b.id, name: b.name }))} onChange={setBranch} />
        <RangeTabs value={range} onChange={setRange} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Doanh thu", formatVnd(total * 1000)], ["Đơn hàng", String(Math.round(total / 39))], ["TB/đơn", "39.000đ"], ["Khách mới", String(Math.round(total / 400))]].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-border p-3"><p className="text-xs">{l}</p><p className="mt-1 text-lg font-bold text-foreground">{v}</p></div>
        ))}
      </div>
      <div className="mt-4 h-48 rounded-xl border border-border p-4"><AreaChart values={series} /></div>
    </div>
  );
}

const statusFlow: Record<DemoOrderStatus, { label: string; next?: DemoOrderStatus; action?: string }> = {
  draft: { label: "Đơn nháp", next: "brewing", action: "Gửi pha chế" },
  brewing: { label: "Đang pha chế", next: "ready", action: "Đánh dấu hoàn thành" },
  ready: { label: "Sẵn sàng giao", next: "paid", action: "Thanh toán (mô phỏng)" },
  paid: { label: "Đã thanh toán (mô phỏng)" },
};

function PosTab() {
  const [cat, setCat] = useState<string>(demoCategories[0]);
  const [q, setQ] = useState("");
  const cart = useDemoCart();
  const list = demoDrinks.filter((d) => (q ? d.name.toLowerCase().includes(q.toLowerCase()) : d.category === cat));
  const flow = statusFlow[cart.status];
  return (
    <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
      <div>
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-40 flex-1">
            <span className="sr-only">Tìm món</span>
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm món…" className="h-10 w-full rounded-lg border border-border pr-3 pl-9 text-sm" />
          </label>
          {demoCategories.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c && !q} onClick={() => { setCat(c); setQ(""); }} className={cn("h-10 rounded-lg px-3 text-sm font-medium ring-1", cat === c && !q ? "bg-brand text-white ring-brand" : "ring-border")}>{c}</button>
          ))}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {list.map((d) => (
            <li key={d.id}>
              <button type="button" onClick={() => cart.add(d)} className="w-full rounded-xl border border-border p-3 text-left transition-colors hover:border-brand hover:bg-brand-light/40">
                <span className="block h-10 rounded-lg" style={{ background: `linear-gradient(135deg, ${d.color}33, ${d.color}66)` }} aria-hidden="true" />
                <span className="mt-2 block text-sm font-medium text-foreground">{d.name}</span>
                <span className="text-sm text-brand">{formatVnd(d.price)}</span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="col-span-full py-6 text-center text-sm">Không tìm thấy món phù hợp.</li>}
        </ul>
      </div>
      <div className="flex flex-col rounded-xl border border-border bg-muted p-4">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-foreground">Giỏ hàng mẫu</p>
          <span className="rounded-full bg-white px-2 py-0.5 text-xs ring-1 ring-border">{flow.label}</span>
        </div>
        <ul className="mt-3 flex-1 space-y-2" aria-live="polite">
          {cart.lines.length === 0 && <li className="py-6 text-center text-sm">Chọn đồ uống để thêm vào giỏ.</li>}
          {cart.lines.map((l) => (
            <li key={l.drink.id} className="flex items-center gap-2 rounded-lg bg-white p-2 ring-1 ring-border">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{l.drink.name}</span>
                <span className="text-xs">{formatVnd(l.drink.price * l.qty)}</span>
              </span>
              <button type="button" aria-label={`Giảm ${l.drink.name}`} onClick={() => cart.change(l.drink.id, -1)} className="grid size-8 place-items-center rounded-md ring-1 ring-border">{l.qty === 1 ? <Trash2 className="size-3.5" /> : <Minus className="size-3.5" />}</button>
              <span className="w-5 text-center text-sm font-semibold">{l.qty}</span>
              <button type="button" aria-label={`Tăng ${l.drink.name}`} onClick={() => cart.change(l.drink.id, 1)} className="grid size-8 place-items-center rounded-md ring-1 ring-border"><Plus className="size-3.5" /></button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-dashed border-border pt-3 font-bold text-foreground">
          <span>Tổng ({cart.count} món)</span>
          <span>{formatVnd(cart.total)}</span>
        </div>
        <div className="mt-3 flex gap-2">
          {flow.next ? (
            <button type="button" disabled={cart.count === 0} onClick={() => cart.setStatus(flow.next!)} className="h-11 flex-1 rounded-lg bg-brand text-sm font-semibold text-white disabled:opacity-40">{flow.action}</button>
          ) : (
            <button type="button" onClick={cart.reset} className="h-11 flex-1 rounded-lg bg-brand text-sm font-semibold text-white">Tạo đơn mới</button>
          )}
          <button type="button" aria-label="Làm mới giỏ hàng" onClick={cart.reset} className="grid size-11 place-items-center rounded-lg ring-1 ring-border"><RotateCcw className="size-4" /></button>
        </div>
      </div>
    </div>
  );
}

const nextTable: Record<TableStatus, TableStatus> = { free: "serving", serving: "free", reserved: "serving" };
const tableLabel: Record<TableStatus, string> = { free: "Trống", serving: "Đang phục vụ", reserved: "Đã đặt" };

function TablesTab() {
  const [tables, setTables] = useState<DemoTable[]>(demoTables);
  const counts = useMemo(() => tables.reduce((acc, t) => ({ ...acc, [t.status]: (acc[t.status] ?? 0) + 1 }), {} as Record<TableStatus, number>), [tables]);
  return (
    <div>
      <p className="text-sm">Bấm vào bàn để đổi trạng thái. Trống {counts.free ?? 0} · Phục vụ {counts.serving ?? 0} · Đã đặt {counts.reserved ?? 0}</p>
      {(["Trong nhà", "Sân vườn"] as const).map((zone) => (
        <div key={zone} className="mt-4">
          <p className="text-sm font-semibold text-coffee">{zone}</p>
          <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {tables.filter((t) => t.zone === zone).map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => setTables((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: nextTable[x.status], minutes: nextTable[x.status] === "serving" ? 1 : undefined } : x)))} className={cn("w-full rounded-xl p-3 text-center ring-1 transition-colors", t.status === "serving" ? "bg-brand text-white ring-brand" : t.status === "reserved" ? "bg-amber-100 text-amber-900 ring-amber-300" : "bg-white text-foreground ring-border hover:ring-brand")}>
                  <span className="block font-bold">{t.name}</span>
                  <span className="text-xs opacity-90">{tableLabel[t.status]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function MenuTab() {
  const [off, setOff] = useState<Set<string>>(new Set(["d5"]));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-left text-sm">
        <thead className="text-xs text-slate-500"><tr><th className="py-2 font-medium">Món</th><th className="font-medium">Danh mục</th><th className="font-medium">Giá</th><th className="font-medium">Còn hàng</th></tr></thead>
        <tbody className="divide-y divide-border">
          {demoDrinks.slice(0, 8).map((d) => {
            const on = !off.has(d.id);
            return (
              <tr key={d.id}>
                <td className="py-2.5 font-medium text-foreground">{d.name}</td>
                <td>{d.category}</td>
                <td>{formatVnd(d.price)}</td>
                <td>
                  <button type="button" role="switch" aria-checked={on} aria-label={`Còn hàng: ${d.name}`} onClick={() => setOff((s) => { const n = new Set(s); if (n.has(d.id)) n.delete(d.id); else n.add(d.id); return n; })} className={cn("relative h-6 w-11 rounded-full transition-colors", on ? "bg-brand" : "bg-slate-300")}>
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", on ? "left-[22px]" : "left-0.5")} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function InventoryTab() {
  const [stock, setStock] = useState(() => ingredients.map((i) => i.stock));
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {ingredients.map((g, i) => {
        const low = stock[i] < g.min;
        return (
          <li key={g.name} className="rounded-xl border border-border p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-foreground">{g.name}</p>
                <p className={cn("text-sm", low ? "font-semibold text-red-600" : "")}>{Math.round(stock[i] * 10) / 10} {g.unit} {low && "· Sắp hết"}</p>
              </div>
              <button type="button" onClick={() => setStock((s) => s.map((v, k) => (k === i ? Math.min(g.max, v + Math.ceil(g.max / 4)) : v)))} className="h-9 shrink-0 rounded-lg px-3 text-sm font-medium text-brand ring-1 ring-brand/40 hover:bg-brand-light">+ Nhập kho</button>
            </div>
            <div className="mt-3 h-2 rounded-full bg-slate-100"><div className={cn("h-full rounded-full transition-all", low ? "bg-red-400" : "bg-brand-accent")} style={{ width: `${(stock[i] / g.max) * 100}%` }} /></div>
          </li>
        );
      })}
    </ul>
  );
}

function CustomersTab() {
  const [q, setQ] = useState("");
  const list = demoCustomers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <label className="relative block max-w-sm">
        <span className="sr-only">Tìm khách hàng</span>
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên khách…" className="h-10 w-full rounded-lg border border-border pr-3 pl-9 text-sm" />
      </label>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {list.map((c) => (
          <li key={c.name} className="flex items-center gap-3 rounded-xl border border-border p-4">
            <span className="grid size-11 place-items-center rounded-full bg-brand-light font-bold text-brand">{c.name.split(" ").pop()?.[0]}</span>
            <span className="flex-1">
              <span className="block font-medium text-foreground">{c.name}</span>
              <span className="text-sm">{c.visits} lượt ghé · {c.points} điểm</span>
            </span>
            <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">{c.tier}</span>
          </li>
        ))}
        {list.length === 0 && <li className="text-sm">Không có khách hàng phù hợp.</li>}
      </ul>
    </div>
  );
}

function ReportsTab() {
  const [range, setRange] = useState<ReportRange>("30d");
  const series = revenueSeries.all[range];
  const top = demoDrinks.slice(0, 5);
  return (
    <div>
      <RangeTabs value={range} onChange={setRange} />
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm font-semibold text-foreground">Doanh thu · {rangeLabel[range]}</p>
          <div className="mt-3 h-44"><BarChart values={series} /></div>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm font-semibold text-foreground">Sản phẩm bán chạy</p>
          <ol className="mt-3 space-y-2.5">
            {top.map((d, i) => (
              <li key={d.id} className="text-sm">
                <div className="flex justify-between"><span>{i + 1}. {d.name}</span><span className="font-medium text-foreground">{(5 - i) * (range === "today" ? 4 : range === "7d" ? 28 : 120)}</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-accent" style={{ width: `${100 - i * 16}%` }} /></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

const panels: Record<TabId, () => JSX.Element> = { dashboard: DashboardTab, pos: PosTab, tables: TablesTab, menu: MenuTab, inventory: InventoryTab, customers: CustomersTab, reports: ReportsTab };

export function ProductDemoSection() {
  const [tab, setTab] = useState<TabId>("pos");
  const Panel = panels[tab];
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setTab(tabs[next].id);
    document.getElementById(`demo-tab-${tabs[next].id}`)?.focus();
  };
  return (
    <section id="mo-phong" aria-labelledby="demo-title" className="section-landing bg-muted">
      <div className="container-page">
        <SectionHeading id="demo-title" eyebrow="Trải nghiệm mô phỏng" title="Dùng thử giao diện BizCoffee ngay trên trang" lead="Thêm đồ uống, đổi trạng thái bàn, chọn chi nhánh… Mọi dữ liệu chỉ tồn tại trong trình duyệt của bạn." />
        <div className="mt-10">
          <BrowserFrame label="demo.bizos · phiên mô phỏng" className="shadow-xl">
            <div role="tablist" aria-label="Giao diện mô phỏng" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-border bg-white px-2">
              {tabs.map((t, i) => (
                <button key={t.id} id={`demo-tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls="demo-panel" tabIndex={tab === t.id ? 0 : -1} onKeyDown={(e) => onKey(e, i)} onClick={() => setTab(t.id)} className={cn("flex shrink-0 items-center gap-2 border-b-2 px-3 py-3.5 text-sm font-medium transition-colors", tab === t.id ? "border-brand text-brand" : "border-transparent text-slate-600 hover:text-foreground")}>
                  <t.icon className="size-4" aria-hidden="true" /> {t.label}
                </button>
              ))}
            </div>
            <div id="demo-panel" role="tabpanel" aria-labelledby={`demo-tab-${tab}`} className="min-h-[420px] p-4 sm:p-6">
              <div key={tab} className="animate-fade-up"><Panel /></div>
            </div>
          </BrowserFrame>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm"><Info className="size-4 text-brand" aria-hidden="true" /> Phiên mô phỏng frontend: không gọi API, không lưu dữ liệu, không phát sinh giao dịch.</p>
        </div>
      </div>
    </section>
  );
}

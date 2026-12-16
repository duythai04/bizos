import { useId, useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { LandingHeading as SectionHeading } from "../components/LandingHeading";
import { cn } from "@/lib/utils";
import { faqGroups } from "../data/faq";

function AccordionItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className="border-b border-border">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="flex w-full items-center justify-between gap-4 py-4 text-left text-[16px] font-semibold text-foreground hover:text-brand">
          {q}
          <ChevronDown className={cn("size-5 shrink-0 text-slate-400 transition-transform", open && "rotate-180 text-brand")} aria-hidden="true" />
        </button>
      </h3>
      <div id={id} role="region" className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <p className="pb-4 leading-relaxed">{a}</p>
        </div>
      </div>
    </div>
  );
}

export function FaqSection() {
  const [group, setGroup] = useState("Tất cả");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(faqGroups[0].items[0].q);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return faqGroups
      .filter((g) => group === "Tất cả" || g.group === group)
      .flatMap((g) => g.items)
      .filter((i) => !term || i.q.toLowerCase().includes(term) || i.a.toLowerCase().includes(term));
  }, [group, q]);

  return (
    <section id="faq" aria-labelledby="faq-title" className="section-landing">
      <div className="container-page">
        <SectionHeading id="faq-title" eyebrow="Câu hỏi thường gặp" title="Giải đáp thắc mắc về BizOS và BizCoffee" />
        <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr]">
          <div>
            <label className="relative block">
              <span className="sr-only">Tìm câu hỏi</span>
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm câu hỏi…" className="h-11 w-full rounded-lg border border-border pr-3 pl-9 text-sm" />
            </label>
            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto lg:flex-col lg:gap-1" role="group" aria-label="Nhóm câu hỏi">
              {["Tất cả", ...faqGroups.map((g) => g.group)].map((g) => (
                <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={cn("shrink-0 rounded-lg px-3 py-2 text-left text-sm font-medium", group === g ? "bg-brand-light text-brand-dark" : "text-slate-600 hover:bg-muted")}>{g}</button>
              ))}
            </div>
          </div>
          <div>
            {items.map((i) => (
              <AccordionItem key={i.q} q={i.q} a={i.a} open={open === i.q} onToggle={() => setOpen(open === i.q ? null : i.q)} />
            ))}
            {items.length === 0 && <p className="py-8 text-center">Không tìm thấy câu hỏi phù hợp.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

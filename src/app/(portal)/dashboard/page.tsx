import Link from "next/link";

const metrics = [
  ["12", "Total Properties", "bg-[#edf2ff]", "⌂", "text-[#4f46e5]"],
  ["11", "Occupied", "bg-[#edf3ff]", "▥", "text-[#2463eb]"],
  ["1", "Vacant", "bg-[#fff1f1]", "⌂", "text-[#ef4444]"],
  ["$26,400", "Rent Collected", "bg-[#effbf5]", "$", "text-[#16a34a]"],
  ["$24,850", "Rent Collected", "bg-[#eefcf4]", "$", "text-[#16a34a]"],
  ["$1,550", "Outstanding", "bg-[#fff2f2]", "!", "text-[#ef4444]"],
];

export default function DashboardPage() {
  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Overview of your property portfolio</p>
        </div>
        <button className="flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm shadow-sm">
          <span className="mr-2">▦</span> This Month
        </button>
      </div>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" aria-label="Portfolio summary">
        {metrics.map(([value, label, color, icon, iconColor]) => (
          <article key={label + value} className="rounded-xl border border-slate-100 bg-white p-4 shadow-[0_3px_12px_rgba(36,48,82,.06)]">
            <div className="flex items-center justify-between">
              <div><p className="text-xl font-bold text-slate-800">{value}</p><p className="mt-1 text-[11px] text-slate-500">{label}</p></div>
              <div className={`grid size-8 place-items-center rounded-lg ${color} ${iconColor} font-bold`}>{icon}</div>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-[1fr_1fr_1fr]">
        <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_3px_12px_rgba(36,48,82,.06)] xl:col-span-1">
          <h2 className="font-bold text-slate-800">Rent Collection</h2>
          <div className="mt-4 flex items-end gap-2 border-b border-slate-100 pb-1" aria-label="Rent collection bar chart">
            {[34, 43, 50, 62, 54, 66, 64, 70, 62, 74, 82, 88].map((height, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-sm bg-[#6c63d8]" style={{ height: `${height}px`, opacity: i < 2 ? .55 : i === 11 ? .8 : 1 }} />
                <span className="text-[9px] text-slate-400">{["Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun"][i]}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_3px_12px_rgba(36,48,82,.06)]">
          <h2 className="font-bold text-slate-800">Tasks &amp; Alerts</h2>
          <div className="mt-4 space-y-2">
            {[
              ["!", "3 overdue rent payments", "/rent", "#ef4444"],
              ["♧", "4 open maintenance requests", "/maintenance", "#2563eb"],
              ["▣", "7 upcoming inspections", "/inspections", "#9333ea"],
              ["▱", "1 tenancy ending this month", "/tenancies", "#4f46e5"],
            ].map(([icon, text, href, color]) => (
              <Link key={text} href={href} className="flex h-12 items-center rounded-lg px-2 hover:bg-slate-50">
                <span className="mr-3 grid size-7 place-items-center rounded-lg bg-slate-100" style={{ color }}>{icon}</span>
                <span className="flex-1 text-sm text-slate-600">{text}</span><span className="text-slate-400">›</span>
              </Link>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_3px_12px_rgba(36,48,82,.06)]">
          <h2 className="font-bold text-slate-800">Property Status</h2>
          <div className="mt-5 flex items-center justify-center">
            <div className="relative grid size-36 place-items-center rounded-full bg-[conic-gradient(#6c63d8_0_91.7%,#f2a2a2_91.7%_100%)] before:absolute before:size-24 before:rounded-full before:bg-white">
              <div className="relative text-center"><p className="text-2xl font-bold">12</p><p className="text-xs text-slate-500">Properties</p></div>
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-5 text-xs text-slate-500"><span><b className="mr-1 text-[#6c63d8]">●</b>Occupied (11) · 91.7%</span><span><b className="mr-1 text-[#f2a2a2]">●</b>Vacant (1)</span></div>
        </article>
      </section>
    </div>
  );
}

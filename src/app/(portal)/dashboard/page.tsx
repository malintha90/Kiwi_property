import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Div } from "@/components/ui/div";
import { getDashboardData } from "@/server/dashboard/get-dashboard-data";
import { getContractorJobs } from "@/server/maintenance/contractor-workflow";
import { getLandlordMaintenanceWorkflow } from "@/server/maintenance/contractor-workflow";

export const instant = false;

export default async function DashboardPage() {
  const dashboard = await getDashboardData();
  const isTenant = dashboard.kind === "TENANT";
  const isContractor = dashboard.kind === "CONTRACTOR";

  if (isTenant) {
    return (
      <div className="p-4 lg:p-8">
        <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Your tenancy and maintenance overview</p>
        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <Card className="p-5"><h2 className="font-bold">My Tenancy</h2><p className="mt-2 text-sm text-slate-500">View your agreement and tenancy details.</p></Card>
          <Card className="p-5"><h2 className="font-bold">Maintenance Requests</h2><p className="mt-2 text-sm text-slate-500">Report and track issues with your property.</p></Card>
        </section>
      </div>
    );
  }

  if (isContractor) {
    const jobs = await getContractorJobs();
    const openQuotes = jobs.filter((job) => job.quotes.length === 0).length;
    const activeJobs = jobs.filter((job) => job.quotes.some((quote) => quote.status === "ACCEPTED") && job.completions.length === 0).length;
    const invoicesAwaitingReview = jobs.filter((job) => job.invoices.length > 0 && job.invoices.some((invoice) => invoice.status !== "PAID")).length;
    return (
      <div className="p-4 lg:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Contractor Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Your assigned work and invoicing overview</p>
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <Card className="p-5"><h2 className="font-bold">{openQuotes}</h2><p className="mt-1 text-sm text-slate-500">Open quotation opportunities</p></Card>
          <Card className="p-5"><h2 className="font-bold">{activeJobs}</h2><p className="mt-1 text-sm text-slate-500">Active jobs</p></Card>
          <Card className="p-5"><h2 className="font-bold">{invoicesAwaitingReview}</h2><p className="mt-1 text-sm text-slate-500">Invoices awaiting review</p></Card>
        </section>
      </div>
    );
  }

  if (dashboard.kind !== "LANDLORD") return null;
  const maintenanceWorkflow = await getLandlordMaintenanceWorkflow();

  const metrics = [
    [String(dashboard.totalProperties), "Total Properties", "bg-[#edf2ff]", "⌂", "text-[#4f46e5]"],
    [String(dashboard.occupiedProperties), "Occupied", "bg-[#edf3ff]", "▥", "text-[#2463eb]"],
    [String(dashboard.vacantProperties), "Vacant", "bg-[#fff1f1]", "⌂", "text-[#ef4444]"],
    ["0", "Active Tenants", "bg-[#effbf5]", "♙", "text-[#16a34a]"],
    ["$0", "Rent Collected", "bg-[#eefcf4]", "$", "text-[#16a34a]"],
    ["$0", "Outstanding", "bg-[#fff2f2]", "!", "text-[#ef4444]"],
  ];

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Overview of your property portfolio</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Link href="/landlord/properties" className="inline-flex h-10 items-center rounded-lg bg-[#632ad8] px-3 text-sm font-semibold text-white shadow-sm">+ Add Property</Link>
          <Link href="/landlord/tenants" className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700">+ Add Tenant</Link>
          <Link href="/landlord/tenancies" className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700">Create Tenancy</Link>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" aria-label="Portfolio summary">
        {metrics.map(([value, label, color, icon, iconColor]) => (
          <Card key={label + value} className="p-4">
            <Div className="flex items-center justify-between">
              <Div><p className="text-xl font-bold text-slate-800">{value}</p><p className="mt-1 text-[11px] text-slate-500">{label}</p></Div>
              <Div className={`grid size-8 place-items-center rounded-lg ${color} ${iconColor} font-bold`}>{icon}</Div>
            </Div>
          </Card>
        ))}
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-[1fr_1fr_1fr]">
        <Card className="p-5 xl:col-span-1">
          <h2 className="font-bold text-slate-800">Rent Collection</h2>
          <div className="mt-4 flex items-end gap-2 border-b border-slate-100 pb-1" aria-label="Rent collection bar chart">
            {[34, 43, 50, 62, 54, 66, 64, 70, 62, 74, 82, 88].map((height, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-sm bg-[#6c63d8]" style={{ height: `${height}px`, opacity: i < 2 ? .55 : i === 11 ? .8 : 1 }} />
                <span className="text-[9px] text-slate-400">{["Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun"][i]}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-slate-800">Tasks &amp; Alerts</h2>
          <div className="mt-4 space-y-2">
            {[
              ["!", "3 overdue rent payments", "/rent", "#ef4444"],
              ["♧", `${maintenanceWorkflow.filter((request) => request.status === "REPORTED" || request.status === "TRIAGE").length} open maintenance requests`, "/maintenance", "#2563eb"],
              ["$", `${maintenanceWorkflow.filter((request) => request.quotes.some((quote) => quote.status === "PENDING")).length} requests awaiting quotation decisions`, "/maintenance", "#16a34a"],
              ["✓", `${maintenanceWorkflow.filter((request) => request.completions.some((completion) => completion.status === "SUBMITTED")).length} jobs awaiting completion approval`, "/maintenance", "#9333ea"],
              ["▣", "7 upcoming inspections", "/inspections", "#9333ea"],
              ["▱", "1 tenancy ending this month", "/tenancies", "#4f46e5"],
            ].map(([icon, text, href, color]) => (
              <Link key={text} href={href} className="flex h-12 items-center rounded-lg px-2 hover:bg-slate-50">
                <span className="mr-3 grid size-7 place-items-center rounded-lg bg-slate-100" style={{ color }}>{icon}</span>
                <span className="flex-1 text-sm text-slate-600">{text}</span><span className="text-slate-400">›</span>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-slate-800">Property Status</h2>
          <div className="mt-5 flex items-center justify-center">
            <div className="relative grid size-36 place-items-center rounded-full bg-[conic-gradient(#6c63d8_0_91.7%,#f2a2a2_91.7%_100%)] before:absolute before:size-24 before:rounded-full before:bg-white">
              <div className="relative text-center"><p className="text-2xl font-bold">{dashboard.totalProperties}</p><p className="text-xs text-slate-500">Properties</p></div>
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-5 text-xs text-slate-500"><span><b className="mr-1 text-[#6c63d8]">●</b>Occupied ({dashboard.occupiedProperties})</span><span><b className="mr-1 text-[#f2a2a2]">●</b>Vacant ({dashboard.vacantProperties})</span></div>
        </Card>
      </section>

    </div>
  );
}

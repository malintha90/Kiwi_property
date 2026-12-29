export const instant = false;

const titles: Record<string, { title: string; description: string; action: string }> = {
  properties: { title: "Properties", description: "Manage rental properties and units", action: "+ Add Property" },
  tenants: { title: "Tenants", description: "Manage tenant profiles and contacts", action: "+ Add Tenant" },
  tenancies: { title: "Tenancies", description: "Review agreements and tenancy terms", action: "+ New Tenancy" },
  rent: { title: "Rent & Payments", description: "Charges, allocations and arrears", action: "Record Payment" },
  maintenance: { title: "Maintenance", description: "Triage requests and manage jobs", action: "+ New Request" },
  contractors: { title: "Contractors", description: "Invited contractors and assignments", action: "+ Add Contractor" },
  invoices: { title: "Rent & Payments", description: "Invoice review and manual payment recording", action: "Record Payment" },
  inspections: { title: "Inspections", description: "Schedule and complete property inspections", action: "+ Schedule Inspection" },
  expenses: { title: "Expenses", description: "Track property costs and suppliers", action: "+ Add Expense" },
  documents: { title: "Documents", description: "Secure property and tenancy files", action: "Upload Document" },
  reports: { title: "Reports", description: "Financial and portfolio reports", action: "Export Report" },
  settings: { title: "Settings", description: "Organisation, users and preferences", action: "Save Changes" },
};

export default async function ModulePage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const module = titles[section] ?? { title: "Page", description: "KiwiProperty module", action: "Create" };

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-slate-900">{module.title}</h1><p className="mt-1 text-sm text-slate-500">{module.description}</p></div>
        <button className="h-10 rounded-lg bg-[#632ad8] px-4 text-sm font-semibold text-white shadow-sm">{module.action}</button>
      </div>
      <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_3px_12px_rgba(36,48,82,.06)]">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="flex h-10 min-w-64 items-center rounded-lg border border-slate-200 px-3 text-slate-400">
            <span className="mr-2">⌕</span><input className="w-full border-0 text-sm text-slate-700 outline-none" placeholder={`Search ${module.title.toLowerCase()}...`} />
          </label>
          <button className="h-10 rounded-lg border border-slate-200 px-3 text-sm text-slate-600">Filter</button>
        </div>
        <div className="grid min-h-72 place-items-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 text-center">
          <div>
            <div className="mx-auto grid size-12 place-items-center rounded-xl bg-white text-xl shadow">▦</div>
            <h2 className="mt-3 font-bold text-slate-700">No records to show</h2>
            <p className="mt-1 text-sm text-slate-500">Add the first record to get started.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

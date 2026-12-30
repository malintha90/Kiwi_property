import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { getProperty } from "@/server/properties/property-service";

export const instant = false;

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();

  const tabs = ["Overview", "Tenants & tenancies", "Rent & payments", "Maintenance", "Contractors", "Documents", "Activity"];

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-5">
        <Link href="/landlord/properties" className="text-sm font-semibold text-[#4f46e5]">← Properties</Link>
        <div className="mt-3 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{property.name}</h1>
            <p className="mt-1 text-sm text-slate-500">{property.addressLine1}, {property.suburb}, {property.city} {property.postcode}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{property.status}</span>
        </div>
      </div>

      <nav className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200" aria-label="Property detail tabs">
        {tabs.map((tab, index) => (
          <span key={tab} className={`whitespace-nowrap px-4 py-3 text-sm ${index === 0 ? "border-b-2 border-[#4f46e5] font-bold text-[#4f46e5]" : "text-slate-500"}`}>{tab}</span>
        ))}
      </nav>

      <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Card className="p-5">
          <h2 className="font-bold text-slate-900">Property overview</h2>
          {property.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={property.photoUrl}
              alt={`${property.name} property`}
              className="mt-4 h-64 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="mt-4 grid h-64 w-full place-items-center rounded-xl bg-[linear-gradient(135deg,#dbeafe,#eff6ff)] text-5xl text-[#4f46e5]" aria-label="No property photo">⌂</div>
          )}
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Bedrooms</p><p className="mt-1 font-bold">{property.bedrooms}</p></div>
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Bathrooms</p><p className="mt-1 font-bold">{property.bathrooms}</p></div>
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Parking</p><p className="mt-1 font-bold">{property.parkingSpaces}</p></div>
            <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Units</p><p className="mt-1 font-bold">{property.units.length}</p></div>
          </div>
          {property.description && <p className="mt-5 text-sm leading-6 text-slate-600">{property.description}</p>}
          {property.features.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{property.features.map((feature) => <span key={feature} className="rounded-full bg-[#eef2ff] px-3 py-1 text-xs font-semibold text-[#4f46e5]">{feature}</span>)}</div>}
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-slate-900">Units</h2>
          {property.units.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No individual units recorded.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {property.units.map((unit) => (
                <div key={unit.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                  <div><p className="text-sm font-bold">{unit.name}</p><p className="text-xs text-slate-500">{unit.status}</p></div>
                  <p className="text-sm font-semibold">${(unit.weeklyRentCents / 100).toFixed(2)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}

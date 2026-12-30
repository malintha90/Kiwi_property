import Link from "next/link";
import { Card } from "@/components/ui/card";
import { PropertyForm } from "@/features/properties/components/property-form";
import { PropertyCardActions } from "@/features/properties/components/property-card-actions";
import { listProperties } from "@/server/properties/property-service";

function nzRent(cents: number) {
  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
  }).format(cents / 100);
}

export const instant = false;

function displayStatus(property: Awaited<ReturnType<typeof listProperties>>[number]) {
  if (property.status === "ARCHIVED") return "Archived";
  const occupiedUnits = property.units.filter((unit) => unit.status === "OCCUPIED").length;
  if (occupiedUnits > 0) return "Occupied";
  if (property.status === "OCCUPIED") return "Occupied";
  if (property.status === "VACANT") return "Vacant";
  if (property.status === "UNDER_CONSTRUCTION") return "Under construction";
  if (property.units.length > occupiedUnits) return "Vacant";
  return "Active";
}

function statusStyles(status: string) {
  if (status === "Occupied") return "bg-[#dcfce7] text-[#15803d]";
  if (status === "Vacant") return "bg-[#fee2e2] text-[#dc2626]";
  if (status === "Archived") return "bg-slate-100 text-slate-600";
  if (status === "Under construction") return "bg-[#fef3c7] text-[#b45309]";
  return "bg-[#e0e7ff] text-[#4338ca]";
}

export default async function LandlordPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search : undefined;
  const status = typeof params.status === "string"
    ? params.status as "ACTIVE" | "VACANT" | "OCCUPIED" | "ARCHIVED"
    : undefined;
  const properties = await listProperties({ search, status });

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Properties</h1>
          <p className="mt-1 text-sm text-slate-500">Manage rental properties and units</p>
        </div>
        <PropertyForm />
      </div>

      <Card className="p-5">
        <form className="mb-5 flex items-center gap-3" action="/landlord/properties">
          <label className="flex h-10 min-w-0 flex-1 items-center rounded-lg border border-slate-200 px-3">
            <span className="mr-2 text-slate-400">⌕</span>
            <input name="search" defaultValue={search} className="w-full border-0 text-sm outline-none" placeholder="Search properties..." />
          </label>
          <select name="status" defaultValue={status ?? ""} className="h-10 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600">
            <option value="">≡ Filter</option>
            <option value="ACTIVE">Active</option>
            <option value="VACANT">Vacant</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="UNDER_CONSTRUCTION">Under construction</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </form>

        {properties.length === 0 ? (
          <div className="grid min-h-72 place-items-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <div>
              <div className="mx-auto grid size-12 place-items-center rounded-xl bg-white text-xl shadow">⌂</div>
              <h2 className="mt-3 font-bold text-slate-700">No properties yet</h2>
              <p className="mt-1 text-sm text-slate-500">Add your first property to get started.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {properties.map((property) => {
              const status = displayStatus(property);
              const unitCount = property.units.length;
              const unitLabel = unitCount === 1 ? "1 Unit" : `${unitCount} Units`;
              const rentalLabel = nzRent(property.weeklyRentCents);

              return (
                <div
                  key={property.id}
                  className="group flex min-h-24 items-center gap-4 rounded-lg border border-slate-100 bg-white px-3 py-3 transition hover:border-[#b9b3ea] hover:shadow-[0_4px_14px_rgba(36,48,82,.08)]"
                >
                  <Link href={`/landlord/properties/${property.id}`} className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-[linear-gradient(135deg,#dbeafe,#eff6ff)]">
                    {property.photoUrl ? (
                      // The photo URL is validated by the property API and stored in Supabase PostgreSQL.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={property.photoUrl}
                        alt={`${property.name} property`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-2xl text-[#4f46e5]" aria-label="No property photo">⌂</div>
                    )}
                  </Link>

                  <Link href={`/landlord/properties/${property.id}`} className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-bold text-slate-800">
                      {property.addressLine1}, {property.suburb}
                    </h2>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      House • {property.bedrooms} bed • {property.bathrooms} bath
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {unitLabel} • {rentalLabel} / week
                    </p>
                  </Link>

                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyles(status)}`}>
                    {status}
                  </span>
                  <PropertyCardActions
                    propertyId={property.id}
                    propertyName={property.name}
                    status={status as "Active" | "Vacant" | "Occupied" | "Under construction" | "Archived"}
                  />
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

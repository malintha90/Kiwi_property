import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { Card } from "@/components/ui/card";
import { PropertyDetailTabs } from "@/features/properties/components/property-detail-tabs";
import { getPropertyDetail } from "@/server/properties/property-detail-service";
import { PropertyEdit } from "@/features/properties/components/property-edit";

export const instant = false;

export default async function PropertyDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const paramsState = await searchParams;
  const tab = typeof paramsState.tab === "string" ? paramsState.tab : "overview";
  let detail;
  try {
    detail = await getPropertyDetail(id);
  } catch {
    notFound();
  }
  const { property, tenants, activity } = detail;
  const maintenanceWithImages = await Promise.all(
    property.maintenanceRequests.map(async (request) => {
      let imageUrls: string[] = [];
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (supabaseUrl && serviceRoleKey && serviceRoleKey !== "your_supabase_service_role_key") {
        const storage = createClient(supabaseUrl, serviceRoleKey);
        await Promise.all(
          request.quotes.map(async (quote) => {
            if (!quote.quoteFileStoragePath) return;
            const signed = await storage.storage
              .from("property-documents")
              .createSignedUrl(quote.quoteFileStoragePath, 60 * 60);
            quote.quoteFileUrl = signed.data?.signedUrl ?? null;
          }),
        );
        const signedUrls = await Promise.all(
          request.imageUrls.map((storagePath) =>
            storage.storage
              .from("property-documents")
              .createSignedUrl(storagePath, 60 * 60)
              .then(({ data }) => data?.signedUrl ?? null),
          ),
        );
        imageUrls = signedUrls.filter((url): url is string => Boolean(url));
        await Promise.all(
          request.completions.map(async (completion) => {
            const completionSignedUrls = await Promise.all(
              completion.imageUrls.map((storagePath) =>
                storage.storage
                  .from("property-documents")
                  .createSignedUrl(storagePath, 60 * 60)
                  .then(({ data }) => data?.signedUrl ?? null),
              ),
            );
            completion.imageUrls = completionSignedUrls.filter((url): url is string => Boolean(url));
          }),
        );
      }
      return { ...request, imageUrls };
    }),
  );
  const tabs = [
    ["overview", "Overview"],
    ["tenants-tenancies", "Tenants & tenancies"],
    ["rent-payments", "Rent & payments"],
    ["maintenance", "Maintenance"],
    ["documents", "Documents"],
    ["activity", "Activity"],
  ] as const;

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-5">
        <Link href="/landlord/properties" className="text-sm font-semibold text-[#4f46e5]">← Properties</Link>
        <div className="mt-3 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{property.name}</h1>
            <p className="mt-1 text-sm text-slate-500">{property.addressLine1}, {property.suburb}, {property.city} {property.postcode}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{property.status}</span>
            <PropertyEdit
              property={{
                id: property.id,
                name: property.name,
                addressLine1: property.addressLine1,
                addressLine2: property.addressLine2,
                suburb: property.suburb,
                city: property.city,
                postcode: property.postcode,
                propertyType: property.propertyType,
                status: property.status,
                description: property.description,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                parkingSpaces: property.parkingSpaces,
                features: property.features,
                ownerReference: property.ownerReference,
                photoUrl: property.photoUrl,
                weeklyRentCents: property.weeklyRentCents,
              }}
            />
          </div>
        </div>
      </div>

      <nav className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200" aria-label="Property detail tabs">
        {tabs.map(([id, label]) => (
          <Link
            key={id}
            href={`?tab=${id}`}
            aria-current={tab === id ? "page" : undefined}
            className={`whitespace-nowrap px-4 py-3 text-sm ${
              tab === id
                ? "border-b-2 border-[#4f46e5] font-bold text-[#4f46e5]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {tab === "overview" ? (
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
          {property.tenancies.find((tenancy) => tenancy.status === "ACTIVE") && (() => {
            const tenancy = property.tenancies.find((item) => item.status === "ACTIVE")!;
            const names = tenancy.parties.map(({ tenant }) => `${tenant.firstName} ${tenant.lastName}`).join(", ");
            const startDate = new Intl.DateTimeFormat("en-NZ", { day: "numeric", month: "short", year: "numeric" }).format(tenancy.startDate);
            const endDate = tenancy.endDate
              ? new Intl.DateTimeFormat("en-NZ", { day: "numeric", month: "short", year: "numeric" }).format(tenancy.endDate)
              : "No end date";
            return (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tenant(s)</p>
                  <p className="mt-2 text-sm font-bold text-slate-800">{names}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tenancy duration</p>
                  <p className="mt-2 text-sm font-bold text-slate-800">{startDate} — {endDate}</p>
                </div>
              </div>
            );
          })()}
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
      ) : (
        <PropertyDetailTabs
          propertyId={property.id}
          tab={tab}
          units={property.units.map((unit) => ({
            id: unit.id,
            name: unit.name,
            status: unit.status,
            weeklyRentCents: unit.weeklyRentCents,
          }))}
          tenants={tenants.map((tenant) => ({
            id: tenant.id,
            firstName: tenant.firstName,
            lastName: tenant.lastName,
            email: tenant.email,
            phone: tenant.phone,
            status: tenant.status,
            assignedToProperty: tenant.assignedToProperty,
          }))}
          tenancies={property.tenancies.map((tenancy) => ({
            id: tenancy.id,
            status: tenancy.status,
            startDate: tenancy.startDate.toISOString(),
            endDate: tenancy.endDate?.toISOString() ?? null,
            rentCents: tenancy.rentCents,
            frequency: tenancy.frequency,
            bondCents: tenancy.bondCents,
            agreementUrl: tenancy.agreementUrl,
            parties: tenancy.parties.map((party) => ({
              tenant: {
                id: party.tenant.id,
                firstName: party.tenant.firstName,
                lastName: party.tenant.lastName,
                email: party.tenant.email,
                phone: party.tenant.phone,
                status: party.tenant.status,
              },
            })),
            rentCharges: tenancy.rentCharges.map((charge) => ({
              id: charge.id,
              dueDate: charge.dueDate.toISOString(),
              amountCents: charge.amountCents,
              paidCents: charge.paidCents,
              status: charge.status,
            })),
          }))}
          maintenance={maintenanceWithImages.map((request) => ({
            id: request.id,
            category: request.category,
            urgency: request.urgency,
            status: request.status,
            description: request.description,
            accessNotes: request.accessNotes,
            imageUrls: request.imageUrls,
            quotes: request.quotes.map((quote) => ({
              id: quote.id,
              contractorOrganisation: quote.contractorOrganisation,
              amountCents: quote.amountCents,
              gstCents: quote.gstCents,
              description: quote.description,
              estimatedStartAt: quote.estimatedStartAt?.toISOString() ?? null,
              estimatedDuration: quote.estimatedDuration,
              status: quote.status,
              quoteFileStoragePath: quote.quoteFileStoragePath,
              quoteFileUrl: quote.quoteFileUrl,
              quoteFileName: quote.quoteFileName,
              createdAt: quote.createdAt.toISOString(),
            })),
            completions: request.completions.map((completion) => ({
              id: completion.id,
              description: completion.description,
              completedAt: completion.completedAt.toISOString(),
              imageUrls: completion.imageUrls,
              invoiceFileUrl: completion.invoiceFileUrl,
              invoiceNumber: completion.invoiceNumber,
              status: completion.status,
            })),
            invoices: request.invoices.map((invoice) => ({
              id: invoice.id,
              invoiceNumber: invoice.invoiceNumber,
              invoiceFileUrl: invoice.invoiceFileUrl,
              subtotalCents: invoice.subtotalCents,
              gstCents: invoice.gstCents,
              totalCents: invoice.totalCents,
              status: invoice.status,
              receiptUrl: invoice.receiptUrl,
              paidAmountCents: invoice.paidAmountCents,
            })),
            createdAt: request.createdAt.toISOString(),
          }))}
          documents={property.documents.map((document) => ({
            id: document.id,
            name: document.name,
            category: document.category,
            fileUrl: document.fileUrl,
            fileType: document.fileType,
            fileSize: document.fileSize,
            createdAt: document.createdAt.toISOString(),
          }))}
          activity={activity.map((item) => ({
            id: item.id,
            action: item.action,
            outcome: item.outcome,
            createdAt: item.createdAt.toISOString(),
            actor: item.actor,
          }))}
        />
      )}
    </div>
  );
}

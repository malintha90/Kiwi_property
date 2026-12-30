"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { postJson, type ApiErrorPayload } from "@/lib/utils/http";
import { useToast } from "@/components/ui/toast";
import { TenantSection } from "@/features/properties/components/tenant-section";

type Tenant = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: string;
  assignedToProperty?: boolean;
};

type Tenancy = {
  id: string;
  status: string;
  startDate: string;
  endDate: string | null;
  rentCents: number;
  frequency: string;
  bondCents: number;
  agreementUrl: string | null;
  parties: Array<{ tenant: Tenant }>;
  rentCharges: Array<{
    id: string;
    dueDate: string;
    amountCents: number;
    paidCents: number;
    status: string;
  }>;
};

type Maintenance = {
  id: string;
  category: string;
  urgency: string;
  status: string;
  description: string;
  accessNotes: string | null;
  createdAt: string;
};

type Contractor = {
  id: string;
  businessName: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  status: string;
};

type Document = {
  id: string;
  name: string;
  category: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
};

type Activity = {
  id: string;
  action: string;
  outcome: string;
  createdAt: string;
  actor: { displayName: string | null; email: string } | null;
};

type Unit = {
  id: string;
  name: string;
  status: string;
  weeklyRentCents: number;
};

type Props = {
  propertyId: string;
  tab: string;
  units: Unit[];
  tenants: Tenant[];
  tenancies: Tenancy[];
  maintenance: Maintenance[];
  contractors: Contractor[];
  documents: Document[];
  activity: Activity[];
};

function nzMoney(amount: number) {
  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
  }).format(amount);
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-NZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function PropertyDetailTabs({
  propertyId,
  tab,
  units,
  tenants,
  tenancies,
  maintenance,
  contractors,
  documents,
  activity,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function submitTab(event: FormEvent<HTMLFormElement>, action: string) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setLoading(true);
    const form = new FormData(formElement);
    const body: Record<string, unknown> = Object.fromEntries(
      Array.from(form.entries())
        .filter(([, value]) => !(value instanceof File))
        .map(([key, value]) => [key, String(value)]),
    );
    if (action === "tenancy") {
      body.tenantIds = form
        .getAll("tenantIds")
        .map((value) => String(value))
        .join(",");
      const agreementFile = form.get("agreementFile");
      if (agreementFile instanceof File && agreementFile.size > 0) {
        const uploadForm = new FormData();
        uploadForm.append("file", agreementFile);
        const uploadResponse = await fetch(`/api/properties/${propertyId}/agreement-upload`, {
          method: "POST",
          body: uploadForm,
          cache: "no-store",
        });
        const uploadPayload = await uploadResponse.json().catch(() => null) as
          | { data?: { url?: string }; message?: string }
          | null;
        if (!uploadResponse.ok || !uploadPayload?.data?.url) {
          setLoading(false);
          const uploadPayloadMessage =
            uploadPayload && "message" in uploadPayload
              ? String(uploadPayload.message)
              : "Unable to upload the tenancy agreement.";
          setError(uploadPayloadMessage);
          showToast(uploadPayloadMessage, "error");
          return;
        }
        body.agreementUrl = uploadPayload.data.url;
      }
    }
    const { response, payload } = await postJson<
      Record<string, unknown>,
      { data?: unknown } & ApiErrorPayload
    >(`/api/properties/${propertyId}/tabs/${action}`, body);
    setLoading(false);

    if (!response?.ok) {
      const message = payload?.message ?? "Unable to save.";
      setError(message);
      showToast(message, "error");
      return;
    }

    const successMessages: Record<string, string> = {
      tenancy: "Tenancy created successfully.",
      rent: "Rent charge created successfully.",
      maintenance: "Maintenance request created successfully.",
      contractor: "Contractor invited successfully.",
      document: "Document added successfully.",
    };
    formElement.reset();
    showToast(successMessages[action] ?? "Saved successfully.");
    router.refresh();
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {tab === "tenants-tenancies" && (
        <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
          <TenantSection
            propertyId={propertyId}
            tenants={tenants.map((tenant) => ({
              id: tenant.id,
              firstName: tenant.firstName,
              lastName: tenant.lastName,
              email: tenant.email,
              phone: tenant.phone,
              status: tenant.status,
              assignedToProperty: tenant.assignedToProperty,
            }))}
          />

          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Create tenancy</h2>
            <form onSubmit={(event) => submitTab(event, "tenancy")} className="mt-4 grid gap-3 sm:grid-cols-2">
              <fieldset className="sm:col-span-2 rounded-lg border border-slate-200 p-3">
                <legend className="px-1 text-xs font-bold text-slate-600">Tenants</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                {tenants.map((tenant) => (
                  <label key={tenant.id} className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" name="tenantIds" value={tenant.id} />
                    {tenant.firstName} {tenant.lastName}
                  </label>
                ))}
                </div>
                {tenants.length === 0 && <p className="text-xs text-slate-500">Add a tenant before creating a tenancy.</p>}
              </fieldset>
              <select name="unitId" defaultValue="" className="h-11 rounded-lg border border-slate-200 px-3">
                <option value="">Property / no unit</option>
                {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </select>
              <input required type="datetime-local" name="startDate" className="h-11 rounded-lg border border-slate-200 px-3" />
              <input type="datetime-local" name="endDate" className="h-11 rounded-lg border border-slate-200 px-3" />
              <input required type="number" min="0" step="0.01" name="rentCents" placeholder="Rent (NZD)" className="h-11 rounded-lg border border-slate-200 px-3" />
              <select name="frequency" defaultValue="WEEKLY" className="h-11 rounded-lg border border-slate-200 px-3">
                <option value="WEEKLY">Weekly</option>
                <option value="FORTNIGHTLY">Fortnightly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
              <input type="number" min="0" step="0.01" name="bondCents" placeholder="Bond (NZD)" className="h-11 rounded-lg border border-slate-200 px-3" />
              <label className="sm:col-span-2 text-sm font-semibold text-slate-700">
                Tenancy agreement
                <input type="file" name="agreementFile" accept=".pdf,.doc,.docx,image/jpeg,image/png" className="mt-2 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <Button type="submit" disabled={loading}>Create tenancy</Button>
            </form>
          </Card>

          <Card className="p-5 xl:col-span-2">
            <h2 className="font-bold text-slate-900">Tenancy history</h2>
            {tenancies.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No tenancies recorded.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {tenancies.map((tenancy) => (
                  <div key={tenancy.id} className="flex flex-wrap items-center justify-between rounded-lg border border-slate-200 p-3">
                    <div>
                      <p className="text-sm font-bold">{tenancy.parties.map(({ tenant }) => `${tenant.firstName} ${tenant.lastName}`).join(", ")}</p>
                      <p className="text-xs text-slate-500">{dateLabel(tenancy.startDate)} · {tenancy.frequency.toLowerCase()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{nzMoney(tenancy.rentCents)} <span className="text-xs font-normal text-slate-500">/ cycle</span></p>
                      {tenancy.agreementUrl && <a href={tenancy.agreementUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs font-semibold text-[#4f46e5]">View agreement</a>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === "rent-payments" && (
        <Card className="p-5">
          <h2 className="font-bold text-slate-900">Create rent charge</h2>
          <form onSubmit={(event) => submitTab(event, "rent")} className="mt-4 grid gap-3 md:grid-cols-4">
            <select required name="tenancyId" defaultValue="" className="h-11 rounded-lg border border-slate-200 px-3">
              <option value="" disabled>Select tenancy</option>
              {tenancies.map((tenancy) => <option key={tenancy.id} value={tenancy.id}>{tenancy.parties.map(({ tenant }) => `${tenant.firstName} ${tenant.lastName}`).join(", ")}</option>)}
            </select>
            <input required type="datetime-local" name="dueDate" className="h-11 rounded-lg border border-slate-200 px-3" />
            <input required type="number" min="0.01" step="0.01" name="amountCents" placeholder="Amount (NZD)" className="h-11 rounded-lg border border-slate-200 px-3" />
            <Button type="submit" disabled={loading}>Add charge</Button>
          </form>
          <div className="mt-5 space-y-2">
            {tenancies.flatMap((tenancy) => tenancy.rentCharges).map((charge) => (
              <div key={charge.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                <div><p className="text-sm font-bold">{nzMoney(charge.amountCents)}</p><p className="text-xs text-slate-500">Due {dateLabel(charge.dueDate)}</p></div>
                <span className="text-xs font-bold text-slate-600">{charge.status}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "maintenance" && (
        <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Report issue</h2>
            <form onSubmit={(event) => submitTab(event, "maintenance")} className="mt-4 space-y-3">
              <input required name="category" placeholder="Category" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <select name="urgency" defaultValue="MEDIUM" className="h-11 w-full rounded-lg border border-slate-200 px-3">
                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="EMERGENCY">Emergency</option>
              </select>
              <select name="unitId" defaultValue="" className="h-11 w-full rounded-lg border border-slate-200 px-3">
                <option value="">Entire property</option>
                {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </select>
              <textarea required name="description" placeholder="Describe the issue" rows={4} className="w-full rounded-lg border border-slate-200 px-3 py-2" />
              <textarea name="accessNotes" placeholder="Access notes" rows={3} className="w-full rounded-lg border border-slate-200 px-3 py-2" />
              <Button type="submit" className="w-full" disabled={loading}>Create maintenance request</Button>
            </form>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Requests</h2>
            <div className="mt-3 space-y-2">
              {maintenance.map((request) => (
                <div key={request.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex justify-between gap-3"><p className="text-sm font-bold">{request.category}</p><span className="text-xs font-bold">{request.status}</span></div>
                  <p className="mt-1 text-sm text-slate-600">{request.description}</p>
                  <p className="mt-2 text-xs text-slate-400">{request.urgency} · {dateLabel(request.createdAt)}</p>
                </div>
              ))}
              {maintenance.length === 0 && <p className="text-sm text-slate-500">No maintenance requests.</p>}
            </div>
          </Card>
        </div>
      )}

      {tab === "contractors" && (
        <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Invite contractor</h2>
            <form onSubmit={(event) => submitTab(event, "contractor")} className="mt-4 space-y-3">
              <input required name="businessName" placeholder="Business name" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <input name="contactName" placeholder="Contact name" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <input type="email" name="email" placeholder="Email" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <input name="phone" placeholder="Phone" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <input name="nzbn" placeholder="NZBN" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="gstRegistered" value="true" /> GST registered</label>
              <Button type="submit" className="w-full" disabled={loading}>Invite contractor</Button>
            </form>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Contractor directory</h2>
            <div className="mt-3 space-y-2">
              {contractors.map((contractor) => (
                <div key={contractor.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                  <div><p className="text-sm font-bold">{contractor.businessName}</p><p className="text-xs text-slate-500">{contractor.contactName || contractor.email || contractor.phone || "No contact details"}</p></div>
                  <span className="text-xs font-bold">{contractor.status}</span>
                </div>
              ))}
              {contractors.length === 0 && <p className="text-sm text-slate-500">No contractors invited.</p>}
            </div>
          </Card>
        </div>
      )}

      {tab === "documents" && (
        <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Add document</h2>
            <form onSubmit={(event) => submitTab(event, "document")} className="mt-4 space-y-3">
              <input required name="name" placeholder="Document name" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <select name="category" defaultValue="Agreement" className="h-11 w-full rounded-lg border border-slate-200 px-3">
                <option>Agreement</option><option>Invoice</option><option>Photo</option><option>Report</option><option>Other</option>
              </select>
              <input required type="url" name="fileUrl" placeholder="Secure file URL" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <input required name="fileType" placeholder="File type, e.g. application/pdf" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <input required type="number" min="1" name="fileSize" placeholder="File size in bytes" className="h-11 w-full rounded-lg border border-slate-200 px-3" />
              <Button type="submit" className="w-full" disabled={loading}>Add document</Button>
            </form>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Documents</h2>
            <div className="mt-3 space-y-2">
              {documents.map((document) => (
                <a key={document.id} href={document.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
                  <div><p className="text-sm font-bold">{document.name}</p><p className="text-xs text-slate-500">{document.category} · {dateLabel(document.createdAt)}</p></div>
                  <span className="text-slate-400">↗</span>
                </a>
              ))}
              {documents.length === 0 && <p className="text-sm text-slate-500">No documents recorded.</p>}
            </div>
          </Card>
        </div>
      )}

      {tab === "activity" && (
        <Card className="p-5">
          <h2 className="font-bold text-slate-900">Activity history</h2>
          <div className="mt-3 space-y-2">
            {activity.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                <div><p className="text-sm font-bold">{item.action}</p><p className="text-xs text-slate-500">{item.actor?.displayName || item.actor?.email || "System"} · {item.outcome}</p></div>
                <p className="text-xs text-slate-400">{dateLabel(item.createdAt)}</p>
              </div>
            ))}
            {activity.length === 0 && <p className="text-sm text-slate-500">No activity recorded.</p>}
          </div>
        </Card>
      )}
    </div>
  );
}

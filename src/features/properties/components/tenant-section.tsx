"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export type TenantRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: string;
  assignedToProperty?: boolean;
};

type TenantSectionProps = {
  propertyId: string;
  tenants: TenantRecord[];
};

export function TenantSection({ propertyId, tenants }: TenantSectionProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [records, setRecords] = useState<TenantRecord[]>(tenants);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function openForm() {
    setFormKey((value) => value + 1);
    setFormOpen(true);
  }

  function cancelForm() {
    setFormOpen(false);
    setFormKey((value) => value + 1);
  }

  async function addTenant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const response = await fetch(`/api/properties/${propertyId}/tabs/tenant`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        phone: formData.get("phone") || undefined,
      }),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null) as
      | { data?: TenantRecord; message?: string }
      | null;

    setLoading(false);
    if (!response.ok) {
      showToast(payload?.message ?? "Unable to add tenant.", "error");
      return;
    }

    if (payload?.data) {
      setRecords((current) => {
        const next = current.filter((tenant) => tenant.id !== payload.data!.id);
        return [payload.data!, ...next];
      });
    }

    form.reset();
    setFormOpen(false);
    setFormKey((value) => value + 1);
    showToast("Tenant added successfully.");
    router.refresh();
  }

  async function removeTenant(tenant: TenantRecord) {
    if (tenant.assignedToProperty) {
      showToast("A tenant cannot be removed after a tenancy is created.", "error");
      return;
    }
    if (!window.confirm(`Remove ${tenant.firstName} ${tenant.lastName}?`)) return;

    setLoading(true);
    const response = await fetch(
      `/api/properties/${propertyId}/tabs/tenant?tenantId=${encodeURIComponent(tenant.id)}`,
      { method: "DELETE", cache: "no-store" },
    );
    const payload = await response.json().catch(() => null) as { message?: string } | null;
    setLoading(false);

    if (!response.ok) {
      showToast(payload?.message ?? "Unable to remove tenant.", "error");
      return;
    }

    setRecords((current) => current.filter((item) => item.id !== tenant.id));
    showToast("Tenant removed successfully.");
    router.refresh();
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-slate-900">Tenants</h2>
          <p className="mt-1 text-xs text-slate-500">
            {records.length} tenant{records.length === 1 ? "" : "s"}
          </p>
        </div>
        <Button type="button" size="sm" onClick={openForm}>
          + Add tenant
        </Button>
      </div>

      {formOpen ? (
        <form
          key={formKey}
          onSubmit={addTenant}
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <input required name="firstName" placeholder="First name" className="h-11 rounded-lg border border-slate-200 px-3" />
          <input required name="lastName" placeholder="Last name" className="h-11 rounded-lg border border-slate-200 px-3" />
          <input required type="email" name="email" placeholder="Email" className="h-11 rounded-lg border border-slate-200 px-3" />
          <input name="phone" placeholder="Phone" className="h-11 rounded-lg border border-slate-200 px-3" />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={cancelForm}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} loadingText="Adding...">Add tenant</Button>
          </div>
        </form>
      ) : (
        <div className="mt-4 space-y-2">
          {records.map((tenant) => (
            <div
              key={tenant.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
            >
              <div>
                <p className="text-sm font-bold text-slate-800">
                  {tenant.firstName} {tenant.lastName}
                </p>
                <p className="text-xs text-slate-500">{tenant.email}</p>
                {tenant.phone && <p className="text-xs text-slate-500">{tenant.phone}</p>}
              </div>
              <div className="flex items-center gap-2">
                {tenant.assignedToProperty ? (
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-500">
                    Locked
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => removeTenant(tenant)}
                    className="cursor-pointer rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
                <span className="rounded-full bg-green-50 px-2 py-1 text-[11px] font-bold text-green-700">
                  {tenant.status}
                </span>
              </div>
            </div>
          ))}
          {records.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-500">
              No tenants have been added.
            </p>
          )}
        </div>
      )}
    </Card>
  );
}

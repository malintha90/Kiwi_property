"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

type PropertyEditProps = {
  property: {
    id: string;
    name: string;
    addressLine1: string;
    addressLine2: string | null;
    suburb: string;
    city: string;
    postcode: string;
    propertyType: string;
    status: string;
    description: string | null;
    bedrooms: number;
    bathrooms: number;
    parkingSpaces: number;
    features: string[];
    ownerReference: string | null;
    photoUrl: string | null;
    weeklyRentCents: number;
  };
};

export function PropertyEdit({ property }: PropertyEditProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const features = String(form.get("features") ?? "").split(",").map((item) => item.trim()).filter(Boolean);
    const response = await fetch(`/api/properties/${property.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        addressLine1: form.get("addressLine1"),
        addressLine2: form.get("addressLine2") || undefined,
        suburb: form.get("suburb"),
        city: form.get("city"),
        postcode: form.get("postcode"),
        propertyType: form.get("propertyType"),
        status: form.get("status"),
        description: form.get("description") || undefined,
        bedrooms: form.get("bedrooms"),
        bathrooms: form.get("bathrooms"),
        parkingSpaces: form.get("parkingSpaces"),
        features,
        ownerReference: form.get("ownerReference") || undefined,
        photoUrl: form.get("photoUrl") || undefined,
        weeklyRentCents: Number(form.get("weeklyRent")) * 100,
      }),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null) as { message?: string } | null;
    setLoading(false);
    if (!response.ok) {
      showToast(payload?.message ?? "Unable to update property.", "error");
      return;
    }
    showToast("Property updated successfully.");
    setOpen(false);
    router.refresh();
  }

  async function handleArchive() {
    if (!window.confirm("Archive this property? Historical tenancy and payment records remain available.")) return;
    setLoading(true);
    const response = await fetch(`/api/properties/${property.id}`, {
      method: "DELETE",
      cache: "no-store",
    });
    setLoading(false);
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { message?: string } | null;
      showToast(payload?.message ?? "Unable to archive property.", "error");
      return;
    }
    showToast("Property archived successfully.");
    router.replace("/landlord/properties");
  }

  return (
    <>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>Edit</Button>
        <Button type="button" variant="ghost" size="sm" className="text-red-600" onClick={handleArchive} loading={loading} loadingText="Archiving...">Archive</Button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Edit property</h2>
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Close</Button>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <input required name="name" defaultValue={property.name} className="sm:col-span-2 h-11 rounded-lg border border-slate-200 px-3" placeholder="Property name" />
              <input required name="addressLine1" defaultValue={property.addressLine1} className="sm:col-span-2 h-11 rounded-lg border border-slate-200 px-3" placeholder="Address" />
              <input name="addressLine2" defaultValue={property.addressLine2 ?? ""} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Address line 2" />
              <input required name="suburb" defaultValue={property.suburb} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Suburb" />
              <input required name="city" defaultValue={property.city} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="City" />
              <input required name="postcode" defaultValue={property.postcode} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Postcode" />
              <select name="propertyType" defaultValue={property.propertyType} className="h-11 rounded-lg border border-slate-200 px-3">
                <option value="HOUSE">House</option><option value="APARTMENT">Apartment</option><option value="TOWNHOUSE">Townhouse</option><option value="UNIT">Unit</option><option value="COMMERCIAL">Commercial</option><option value="OTHER">Other</option>
              </select>
              <select name="status" defaultValue={property.status} disabled={property.status === "OCCUPIED"} className="h-11 rounded-lg border border-slate-200 px-3 disabled:bg-slate-100">
                <option value="ACTIVE">Active</option><option value="UNDER_CONSTRUCTION">Under construction</option><option value="OCCUPIED" disabled>Occupied</option>
              </select>
              <input type="number" min="0" name="bedrooms" defaultValue={property.bedrooms} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Bedrooms" />
              <input type="number" min="0" name="bathrooms" defaultValue={property.bathrooms} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Bathrooms" />
              <input type="number" min="0" name="parkingSpaces" defaultValue={property.parkingSpaces} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Parking" />
              <input type="number" min="0" step="0.01" name="weeklyRent" defaultValue={(property.weeklyRentCents / 100).toFixed(2)} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Weekly rent" />
              <input name="ownerReference" defaultValue={property.ownerReference ?? ""} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Owner reference" />
              <input type="url" name="photoUrl" defaultValue={property.photoUrl ?? ""} className="h-11 rounded-lg border border-slate-200 px-3" placeholder="Photo URL" />
              <input name="features" defaultValue={property.features.join(", ")} className="sm:col-span-2 h-11 rounded-lg border border-slate-200 px-3" placeholder="Features" />
              <textarea name="description" defaultValue={property.description ?? ""} rows={3} className="sm:col-span-2 rounded-lg border border-slate-200 px-3 py-2" placeholder="Description" />
              <div className="sm:col-span-2 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" loading={loading} loadingText="Saving...">Save changes</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </>
  );
}

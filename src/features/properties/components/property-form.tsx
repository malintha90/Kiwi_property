"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { postJson, type ApiErrorPayload } from "@/lib/utils/http";
import { useToast } from "@/components/ui/toast";

export function PropertyForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const features = String(form.get("features") ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const { response, payload } = await postJson<
      Record<string, unknown>,
      { data?: { id: string } } & ApiErrorPayload
    >("/api/properties", {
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
      availableDate: form.get("availableDate")
        ? new Date(`${form.get("availableDate")}T00:00:00+13:00`).toISOString()
        : "",
      units: [],
    });

    setLoading(false);
    if (!response?.ok) {
      const message = payload?.message ?? "Unable to create property.";
      setError(message);
      showToast(message, "error");
      return;
    }

    event.currentTarget.reset();
    showToast("Property created successfully.");
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>+ Add Property</Button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4" role="dialog" aria-modal="true" aria-labelledby="property-form-title">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#4f46e5]">New property</p>
                <h2 id="property-form-title" className="mt-1 text-xl font-bold text-slate-900">Add property</h2>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Close</Button>
            </div>

            {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2 text-sm font-semibold">Property name<input required name="name" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="sm:col-span-2 text-sm font-semibold">Address<input required name="addressLine1" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">Address line 2<input name="addressLine2" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">Suburb<input required name="suburb" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">City<input required name="city" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">NZ postcode<input required name="postcode" inputMode="numeric" pattern="[0-9]{4}" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">Property type<select required name="propertyType" defaultValue="HOUSE" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3"><option value="HOUSE">House</option><option value="APARTMENT">Apartment</option><option value="TOWNHOUSE">Townhouse</option><option value="UNIT">Unit</option><option value="COMMERCIAL">Commercial</option><option value="OTHER">Other</option></select></label>
              <label className="text-sm font-semibold">Property status<select name="status" defaultValue="ACTIVE" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3"><option value="ACTIVE">Active</option><option value="UNDER_CONSTRUCTION">Under construction</option></select></label>
              <label className="text-sm font-semibold">Bedrooms<input required type="number" min="0" name="bedrooms" defaultValue="0" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">Bathrooms<input required type="number" min="0" name="bathrooms" defaultValue="0" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">Parking<input required type="number" min="0" name="parkingSpaces" defaultValue="0" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">Weekly rent (NZD)<input required type="number" min="0" step="0.01" name="weeklyRent" defaultValue="0" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="text-sm font-semibold">Available date<input type="date" name="availableDate" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="sm:col-span-2 text-sm font-semibold">Owner reference<input name="ownerReference" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="sm:col-span-2 text-sm font-semibold">Property image URL<input type="url" name="photoUrl" placeholder="https://example.com/property-photo.jpg" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="sm:col-span-2 text-sm font-semibold">Features (comma separated)<input name="features" placeholder="Heat pump, alarm, deck" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
              <label className="sm:col-span-2 text-sm font-semibold">Description<textarea name="description" rows={3} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create property"}</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </>
  );
}

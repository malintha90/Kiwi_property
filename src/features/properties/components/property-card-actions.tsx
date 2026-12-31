"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/toast";

type PropertyCardActionsProps = {
  propertyId: string;
  propertyName: string;
  status: "Active" | "Vacant" | "Occupied" | "Under construction" | "Archived";
};

export function PropertyCardActions({
  propertyId,
  propertyName,
  status,
}: PropertyCardActionsProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function setStatus(nextStatus: "ACTIVE" | "UNDER_CONSTRUCTION") {
    setLoading(true);
    const response = await fetch(`/api/properties/${propertyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null) as { message?: string } | null;
    if (!response.ok) {
      showToast(payload?.message ?? "Unable to update property status.", "error");
      setLoading(false);
      setOpen(false);
      return;
    }
    showToast(nextStatus === "ACTIVE" ? "Property set to Active." : "Property set to Under Construction.");
    setLoading(false);
    setOpen(false);
    router.refresh();
  }

  async function archiveProperty() {
    setLoading(true);
    const response = await fetch(`/api/properties/${propertyId}`, {
      method: "DELETE",
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null) as { message?: string } | null;
    if (!response.ok) {
      showToast(payload?.message ?? "Unable to archive property.", "error");
      setLoading(false);
      setOpen(false);
      return;
    }
    showToast("Property archived successfully.");
    setLoading(false);
    setOpen(false);
    router.refresh();
  }

  const occupied = status === "Occupied";

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label={`More actions for ${propertyName}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="grid size-8 cursor-pointer place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        ⋮
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-20 w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-xl">
          <Link
            href={`/landlord/properties/${propertyId}`}
            className="block px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            View property
          </Link>
          <button
            type="button"
            disabled={loading || occupied}
            onClick={() => setStatus("ACTIVE")}
            className="block w-full cursor-pointer px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
          >
            Set Active
          </button>
          <button
            type="button"
            disabled={loading || occupied}
            onClick={() => setStatus("UNDER_CONSTRUCTION")}
            className="block w-full cursor-pointer px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
          >
            Set Under Construction
          </button>
          {occupied && (
            <p className="border-t border-slate-100 px-3 py-2 text-xs leading-4 text-slate-400">
              Occupied status is managed by tenancy.
            </p>
          )}
          <button
            type="button"
            disabled={loading || occupied}
            onClick={archiveProperty}
            className="block w-full cursor-pointer border-t border-slate-100 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-slate-300"
          >
            Archive property
          </button>
        </div>
      )}
    </div>
  );
}

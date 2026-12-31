"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { postJson } from "@/lib/utils/http";

type Quote = {
  id: string;
  amountCents: number;
  gstCents: number;
  description: string;
  estimatedDuration: string | null;
  status: string;
  quoteFileName: string | null;
  quoteFileUrl: string | null;
};

type Job = {
  id: string;
  category: string;
  urgency: string;
  status: string;
  description: string;
  accessNotes: string | null;
  imageUrls: string[];
  createdAt: string;
  property: { id: string; name: string; addressLine1: string; suburb: string | null; city: string };
  quotes: Quote[];
  completionSubmitted: boolean;
};

export function ContractorJobDetail({ job }: { job: Job }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const ownQuote = job.quotes[0];
  const accepted = ownQuote?.status === "ACCEPTED";

  async function submitQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const file = form.get("quoteFile");
    let quoteFileStoragePath: string | undefined;
    let quoteFileName: string | undefined;

    if (file instanceof File && file.size > 0) {
      const uploadForm = new FormData();
      uploadForm.append("file", file);
      const uploadResponse = await fetch(`/api/maintenance/${job.id}/quote-upload`, {
        method: "POST",
        body: uploadForm,
        cache: "no-store",
      });
      const uploadPayload = await uploadResponse.json().catch(() => null) as
        | { data?: { storagePath?: string; fileName?: string }; message?: string }
        | null;
      if (!uploadResponse.ok || !uploadPayload?.data?.storagePath) {
        showToast(uploadPayload?.message ?? "Unable to upload quotation.", "error");
        return;
      }
      quoteFileStoragePath = uploadPayload.data.storagePath;
      quoteFileName = uploadPayload.data.fileName;
    }

    const amountDollars = Number(form.get("amount"));
    const gstDollars = Number(form.get("gst") || 0);
    setLoading(true);
    const { response, payload } = await postJson<
      {
        amountCents: number;
        gstCents: number;
        description: string;
        estimatedDuration: string;
        quoteFileStoragePath?: string;
        quoteFileName?: string;
      },
      { message?: string }
    >(`/api/maintenance/${job.id}/quotes`, {
      amountCents: Math.round(amountDollars * 100),
      gstCents: Math.round(gstDollars * 100),
      description: String(form.get("description")),
      estimatedDuration: String(form.get("estimatedDuration")),
      quoteFileStoragePath,
      quoteFileName,
    });
    setLoading(false);
    if (!response?.ok) {
      showToast(payload?.message ?? "Unable to submit quotation.", "error");
      return;
    }
    formElement.reset();
    showToast("Quotation sent to the landlord.");
    router.refresh();
  }

  async function submitCompletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ownQuote) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const imageFiles = form
      .getAll("images")
      .filter((value): value is File => value instanceof File && value.size > 0);
    let imageUrls: string[] = [];
    if (imageFiles.length > 0) {
      const uploadForm = new FormData();
      imageFiles.forEach((file) => uploadForm.append("files", file));
      const uploadResponse = await fetch(`/api/properties/${job.property.id}/maintenance-images`, {
        method: "POST",
        body: uploadForm,
        cache: "no-store",
      });
      const uploadPayload = await uploadResponse.json().catch(() => null) as
        | { data?: { storagePaths?: string[] }; message?: string }
        | null;
      if (!uploadResponse.ok || !uploadPayload?.data?.storagePaths) {
        showToast(uploadPayload?.message ?? "Unable to upload completion images.", "error");
        return;
      }
      imageUrls = uploadPayload.data.storagePaths;
    }

    setLoading(true);
    const { response, payload } = await postJson<
      {
        quoteId: string;
        description: string;
        completedAt: string;
        imageUrls: string[];
        invoiceFileUrl: string;
        invoiceNumber: string;
      },
      { message?: string }
    >(`/api/maintenance/${job.id}/completion`, {
      quoteId: ownQuote.id,
      description: String(form.get("description")),
      completedAt: new Date(String(form.get("completedAt"))).toISOString(),
      imageUrls,
      invoiceFileUrl: "",
      invoiceNumber: String(form.get("invoiceNumber") || ""),
    });
    setLoading(false);
    if (!response?.ok) {
      showToast(payload?.message ?? "Unable to submit job completion.", "error");
      return;
    }
    showToast("Completion submitted for landlord approval.");
    router.refresh();
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
      <Card className="overflow-hidden p-0">
        {job.imageUrls.length > 0 ? (
          <div className="grid grid-cols-2 gap-1 bg-slate-100 md:grid-cols-3">
            {job.imageUrls.map((imageUrl) => (
              <a key={imageUrl} href={imageUrl} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt={`${job.category} maintenance`} className="h-full w-full object-cover" />
              </a>
            ))}
          </div>
        ) : (
          <div className="grid h-48 place-items-center bg-slate-100 text-3xl text-slate-400">⌂</div>
        )}
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#4f46e5]">{job.category}</p>
              <h1 className="mt-1 text-xl font-bold text-slate-900">{job.property.name}</h1>
              <p className="mt-1 text-sm text-slate-500">{job.property.addressLine1}, {job.property.suburb || ""} {job.property.city}</p>
            </div>
            <div className="text-right">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{job.status}</span>
              <p className="mt-2 text-xs text-slate-500">{job.urgency} priority</p>
            </div>
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Issue description</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">{job.description}</p>
          </div>
          {job.accessNotes && (
            <div className="mt-4 rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Access notes</p>
              <p className="mt-1 text-sm text-slate-700">{job.accessNotes}</p>
            </div>
          )}
        </div>
      </Card>

      <div className="grid content-start gap-5">
        {!ownQuote ? (
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Submit quotation</h2>
            <form className="mt-4 grid gap-3" onSubmit={submitQuote}>
              <input required type="number" min="0.01" step="0.01" name="amount" placeholder="Quotation amount (NZD)" className="h-11 rounded-lg border border-slate-200 px-3" />
              <input type="number" min="0" step="0.01" name="gst" placeholder="GST (NZD, optional)" className="h-11 rounded-lg border border-slate-200 px-3" />
              <input name="estimatedDuration" placeholder="Estimated duration" className="h-11 rounded-lg border border-slate-200 px-3" />
              <textarea required name="description" placeholder="Quote scope and inclusions" rows={4} className="rounded-lg border border-slate-200 px-3 py-2" />
              <label className="text-sm font-semibold text-slate-700">
                Quotation document
                <input type="file" name="quoteFile" accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png" className="mt-2 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <Button type="submit" loading={loading} loadingText="Sending quotation...">Send quotation</Button>
            </form>
          </Card>
        ) : (
          <Card
            className={`p-5 ${
              ownQuote.status === "ACCEPTED"
                ? "border-green-300 bg-green-50"
                : ownQuote.status === "REJECTED" || job.status === "JOB_CREATED" || job.status === "COMPLETED"
                  ? "border-red-200 bg-red-50"
                  : ""
            }`}
          >
            <h2 className="font-bold text-slate-900">Your quotation</h2>
            <p className="mt-3 text-lg font-bold">${((ownQuote.amountCents + ownQuote.gstCents) / 100).toFixed(2)} NZD</p>
            <p className="mt-2 text-sm text-slate-600">{ownQuote.description}</p>
            {ownQuote.estimatedDuration && <p className="mt-2 text-xs text-slate-500">Duration: {ownQuote.estimatedDuration}</p>}
            {ownQuote.quoteFileName && <p className="mt-3 text-xs font-semibold text-slate-500">Document: {ownQuote.quoteFileName}</p>}
            {ownQuote.quoteFileUrl && (
              <a href={ownQuote.quoteFileUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block text-xs font-semibold text-[#4f46e5]">Download quotation document</a>
            )}
            <span
              className={`mt-4 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
                ownQuote.status === "ACCEPTED"
                  ? "bg-green-600 text-white"
                  : ownQuote.status === "REJECTED" || job.status === "JOB_CREATED" || job.status === "COMPLETED"
                    ? "bg-red-600 text-white"
                    : "bg-amber-100 text-amber-700"
              }`}
            >
              {ownQuote.status === "ACCEPTED"
                ? "QUOTATION ACCEPTED"
                : ownQuote.status === "REJECTED" || job.status === "JOB_CREATED" || job.status === "COMPLETED"
                  ? "QUOTATION CLOSED"
                  : "QUOTATION PENDING"}
            </span>
          </Card>
        )}

        {accepted && !job.completionSubmitted && (
          <Card className="p-5">
            <h2 className="font-bold text-slate-900">Submit job completion</h2>
            <form className="mt-4 grid gap-3" onSubmit={submitCompletion}>
              <input required type="datetime-local" name="completedAt" className="h-11 rounded-lg border border-slate-200 px-3" />
              <input name="invoiceNumber" placeholder="Invoice number" className="h-11 rounded-lg border border-slate-200 px-3" />
              <label className="text-sm font-semibold text-slate-700">
                Completion images
                <input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple className="mt-2 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <textarea required name="description" placeholder="Work completed and details" rows={4} className="rounded-lg border border-slate-200 px-3 py-2" />
              <Button type="submit" loading={loading} loadingText="Submitting completion...">Submit completion</Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
